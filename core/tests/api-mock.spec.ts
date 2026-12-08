import { test, expect } from '@playwright/test';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { ApiMock } from '../http/ApiMock';

/**
 * Testes da própria base: garantem que o ApiMock simula, registra, entrega
 * respostas em sequência e bloqueia chamadas não simuladas. Rodam sem nenhum
 * produto no ar (servidor local de uma página só).
 */
let servidor: Server;
let origem: string;

const PAGINA = `<!doctype html><html><body>
<button id="pagar">Pagar</button><pre id="saida"></pre>
<script>
  async function chamar(metodo, caminho, corpo, cabecalhos) {
    const r = await fetch(caminho, { method: metodo, headers: { 'content-type': 'application/json', ...cabecalhos }, body: corpo && JSON.stringify(corpo) });
    return { status: r.status, corpo: await r.json() };
  }
  window.chamar = chamar;
</script></body></html>`;

test.beforeAll(async () => {
  servidor = createServer((_, res) => {
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end(PAGINA);
  });
  await new Promise<void>((resolve) => servidor.listen(0, '127.0.0.1', resolve));
  origem = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});

test.afterAll(() => servidor.close());

type Chamar = (
  metodo: string,
  caminho: string,
  corpo?: unknown,
  cabecalhos?: Record<string, string>,
) => Promise<{ status: number; corpo: unknown }>;

test('simula o endpoint e registra o corpo enviado', async ({ page }) => {
  const api = new ApiMock(page);
  const pagar = { metodo: 'POST', caminho: '/pix/pay' } as const;
  await api.simular(pagar, { corpo: { id: 'inv_1' } });
  await page.goto(origem);

  const resposta = await page.evaluate(() => (window as unknown as { chamar: Chamar }).chamar('POST', '/api/pix/pay', { amount: 7 }));

  expect(resposta).toEqual({ status: 200, corpo: { id: 'inv_1' } });
  expect(api.ultimaChamadaDe(pagar)?.corpo).toEqual({ amount: 7 });
});

test('entrega respostas em sequência e repete a última', async ({ page }) => {
  const api = new ApiMock(page);
  await api.simular({ metodo: 'GET', caminho: '/invoices/info/:id' }, [
    { corpo: { status: 'WAITING_WITHDRAW' } },
    { corpo: { status: 'PAID' } },
  ]);
  await page.goto(origem);

  const status = await page.evaluate(async () => {
    const { chamar } = window as unknown as { chamar: Chamar };
    const lista: unknown[] = [];
    for (let i = 0; i < 3; i++) lista.push((await chamar('GET', '/invoices/info/inv_1')).corpo);
    return lista;
  });

  expect(status).toEqual([{ status: 'WAITING_WITHDRAW' }, { status: 'PAID' }, { status: 'PAID' }]);
});

test('não confunde /invoices com /invoices/info/:id e respeita o método', async ({ page }) => {
  const api = new ApiMock(page);
  const lista = { metodo: 'GET', caminho: '/invoices' } as const;
  const detalhe = { metodo: 'GET', caminho: '/invoices/info/:id' } as const;
  await api.simular(lista, { corpo: { tipo: 'lista' } });
  await api.simular(detalhe, { corpo: { tipo: 'detalhe' } });
  await page.goto(origem);

  const [a, b] = await page.evaluate(async () => {
    const { chamar } = window as unknown as { chamar: Chamar };
    return [(await chamar('GET', '/invoices')).corpo, (await chamar('GET', '/invoices/info/9')).corpo];
  });

  expect(a).toEqual({ tipo: 'lista' });
  expect(b).toEqual({ tipo: 'detalhe' });
  expect(api.chamadasDe(lista)).toHaveLength(1);
  expect(api.chamadasDe(detalhe)).toHaveLength(1);
});

test('simular de novo troca as respostas em vez de empilhar', async ({ page }) => {
  const api = new ApiMock(page);
  const tarifa = { metodo: 'POST', caminho: '/pix/fee-quote' } as const;
  await api.simular(tarifa, { corpo: { fee: 1 } });
  await api.simular(tarifa, { status: 500, corpo: { erro: true } });
  await page.goto(origem);

  const resposta = await page.evaluate(() => (window as unknown as { chamar: Chamar }).chamar('POST', '/pix/fee-quote', {}));

  expect(resposta.status).toBe(500);
  expect(api.chamadasDe(tarifa)).toHaveLength(1);
});

test('bloqueia e lista chamadas não simuladas ao host da API', async ({ page }) => {
  const api = new ApiMock(page, origem);
  await api.iniciar();
  await api.simular({ metodo: 'GET', caminho: '/users/logged' }, { corpo: { ok: true } });
  await page.goto(origem);

  const [simulada, esquecida] = await page.evaluate(async () => {
    const { chamar } = window as unknown as { chamar: Chamar };
    return [await chamar('GET', '/users/logged'), await chamar('GET', '/account/balance')];
  });

  expect(simulada.status).toBe(200);
  expect(esquecida.status).toBe(501);
  expect(api.chamadasNaoSimuladas).toEqual([`GET ${origem}/account/balance`]);
});

test('responde pela requisição (cabeçalho e parâmetros) e registra os cabeçalhos', async ({ page }) => {
  const api = new ApiMock(page);
  const saldo = { metodo: 'GET', caminho: '/account/balance' } as const;
  await api.simular(saldo, ({ cabecalhos, url }) => ({
    corpo: { conta: cabecalhos['x-account-context'], pagina: new URL(url).searchParams.get('page') },
  }));
  await page.goto(origem);

  const [central, nominal] = await page.evaluate(async () => {
    const { chamar } = window as unknown as { chamar: Chamar };
    return [
      (await chamar('GET', '/account/balance?page=1', undefined, { 'x-account-context': 'wallet' })).corpo,
      (await chamar('GET', '/account/balance?page=2', undefined, { 'x-account-context': 'nominal' })).corpo,
    ];
  });

  expect(central).toEqual({ conta: 'wallet', pagina: '1' });
  expect(nominal).toEqual({ conta: 'nominal', pagina: '2' });
  expect(api.chamadasDe(saldo).map((c) => c.cabecalhos['x-account-context'])).toEqual(['wallet', 'nominal']);
});

test('lista todas as chamadas simuladas na ordem', async ({ page }) => {
  const api = new ApiMock(page);
  const usuario = { metodo: 'GET', caminho: '/users/logged' } as const;
  const limites = { metodo: 'GET', caminho: '/invoices/my-limits' } as const;
  await api.simular(usuario, { corpo: {} });
  await api.simular(limites, { corpo: {} });
  await page.goto(origem);

  await page.evaluate(async () => {
    const { chamar } = window as unknown as { chamar: Chamar };
    await chamar('GET', '/invoices/my-limits');
    await chamar('GET', '/users/logged');
  });

  expect(api.chamadasRegistradas.map((c) => [c.ordem, c.endpoint.caminho])).toEqual([
    [1, '/invoices/my-limits'],
    [2, '/users/logged'],
  ]);
});
