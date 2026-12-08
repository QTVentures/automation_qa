import { test, expect } from '@playwright/test';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { RegistroDeRede } from '../diagnostico/RegistroDeRede';

let servidor: Server;
let origem: string;

test.beforeAll(async () => {
  servidor = createServer((req, res) => {
    if (req.url === '/app.js') {
      res.writeHead(200, { 'content-type': 'text/javascript' });
      return void res.end('const resposta = {};\nfunction contar() { return resposta.meta.totalItems; }\nsetTimeout(contar, 0);\n');
    }
    if (req.url === '/quebra') {
      res.writeHead(200, { 'content-type': 'text/html' });
      return void res.end('<!doctype html><html><body><script src="/app.js"></script></body></html>');
    }
    const ehApi = req.url?.startsWith('/api/') ?? false;
    res.writeHead(req.url?.startsWith('/api/erro') ? 500 : 200, { 'content-type': ehApi ? 'application/json' : 'text/html' });
    res.end(ehApi ? '{}' : '<!doctype html><html><body>ok</body></html>');
  });
  await new Promise<void>((resolve) => servidor.listen(0, '127.0.0.1', resolve));
  origem = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});

test.afterAll(() => servidor.close());

test('agrupa as chamadas de API por método, caminho e status, da mais frequente para a menos', async ({ page }) => {
  const registro = new RegistroDeRede(page);
  await page.goto(origem);

  await page.evaluate(async () => {
    for (let i = 0; i < 3; i++) await fetch('/api/saldo?x=' + i);
    await fetch('/api/erro', { method: 'POST' });
  });

  await expect.poll(() => registro.resumo()).toBe(['   3× GET /api/saldo → 200', '   1× POST /api/erro → 500'].join('\n'));
});

test('mostra o trecho do código do front onde o erro de JavaScript aconteceu', async ({ page }) => {
  const registro = new RegistroDeRede(page);
  await page.goto(`${origem}/quebra`);

  await expect.poll(() => registro.erros()).toContain("reading 'totalItems'");
  const trecho = await registro.trechoDoErro();
  expect(trecho).toContain('/app.js:2:');
  expect(trecho).toContain('resposta.meta.totalItems');

  const trechos = await registro.trechosDoFront(['function contar', 'naoExiste'], 20);
  expect(trechos).toContain('=== function contar (1)');
  expect(trechos).toContain('=== naoExiste: não encontrado');
});

test('anota as trocas de URL da página em ordem', async ({ page }) => {
  const registro = new RegistroDeRede(page);
  await page.goto(`${origem}/primeira`);
  await page.goto(`${origem}/segunda`);

  await expect.poll(() => registro.caminhoPercorrido()).toBe('/primeira → /segunda');
});
