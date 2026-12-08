import { test, expect } from '../../../fixtures';
import { API, CABECALHO_DA_CONTA, CONTEXTO_DA_CONTA } from '../../../api/endpoints';
import type { ApiMock } from '../../../../../core/http/ApiMock';
import { umMovimento } from '../../../data/massas';
import { entrarNoApp } from '../../../flows/sessao';
import { TEXTOS } from '../../../textos';

const { extrato } = TEXTOS;

/** 05/12/2026 às 15:00 em Brasília (18:00 UTC). */
const AGORA = new Date('2026-12-05T18:00:00Z');

const DE_HOJE = umMovimento().recebido(12).com('Pagadora de Hoje').em('2026-12-05T13:00:00Z').build();
const DE_ONTEM = umMovimento().enviado(8).com('Recebedor de Ontem').comEndToEnd('E00000000202612040000QA0000042').em('2026-12-04T13:00:00Z').build();

/** Parâmetro da última busca do extrato (`GET /invoices`). */
const ultimoParametro = (api: ApiMock, nome: string) => {
  const chamada = api.ultimaChamadaDe(API.invoices);
  return chamada ? new URL(chamada.url).searchParams.get(nome) : undefined;
};

/** F17 · Extrato (GDX-1118). P0: onde o cliente confere se o dinheiro saiu ou entrou. */
test.describe('Extrato', { tag: ['@regressivo', '@globaldex', '@extrato'] }, () => {
  test.use({ timezoneId: 'America/Sao_Paulo' });

  test.describe('com movimentos de hoje e de ontem', () => {
    test.beforeEach(async ({ page, backend, extratoPage }) => {
      await page.clock.install({ time: AGORA });
      await entrarNoApp(page, backend);
      await backend.extratoComFiltros([DE_HOJE, DE_ONTEM]);
      await extratoPage.abrir();
      await expect(extratoPage.linha(DE_HOJE.counterparty.name)).toBeVisible();
    });

    test('EXT-001: mostra saldo, busca, filtros, período, exportar e grupos "Hoje" e "Ontem"', { tag: '@smoke' }, async ({
      extratoPage,
    }) => {
      await expect(extratoPage.saldoDisponivel).toBeVisible();
      await expect(extratoPage.campoBusca).toBeVisible();
      await expect(extratoPage.botaoFiltrar).toBeVisible();
      await expect(extratoPage.botaoPeriodo).toBeVisible();
      await expect(extratoPage.botaoExportar).toBeVisible();
      await expect(extratoPage.grupoHoje).toBeVisible();
      await expect(extratoPage.grupoOntem).toBeVisible();

      const hoje = await extratoPage.posicaoVertical(extratoPage.grupoHoje);
      const ontem = await extratoPage.posicaoVertical(extratoPage.grupoOntem);
      const linhaDeHoje = await extratoPage.posicaoVertical(extratoPage.linha(DE_HOJE.counterparty.name));
      const linhaDeOntem = await extratoPage.posicaoVertical(extratoPage.linha(DE_ONTEM.counterparty.name));
      expect(linhaDeHoje, 'movimento de hoje abaixo de "Hoje"').toBeGreaterThan(hoje);
      expect(linhaDeHoje, 'movimento de hoje acima de "Ontem"').toBeLessThan(ontem);
      expect(linhaDeOntem, 'movimento de ontem abaixo de "Ontem"').toBeGreaterThan(ontem);
    });

    test('EXT-001: "Entradas" e "Saídas" filtram no back (type=credit|debit)', async ({ extratoPage, api }) => {
      await extratoPage.filtrarPor(extrato.filtroEntradas);
      await expect.poll(() => ultimoParametro(api, 'type')).toBe('credit');
      await expect(extratoPage.linha(DE_HOJE.counterparty.name)).toBeVisible();
      await expect(extratoPage.linha(DE_ONTEM.counterparty.name)).toHaveCount(0);

      await extratoPage.filtrarPor(extrato.filtroSaidas);
      await expect.poll(() => ultimoParametro(api, 'type')).toBe('debit');
      await expect(extratoPage.linha(DE_ONTEM.counterparty.name)).toBeVisible();
      await expect(extratoPage.linha(DE_HOJE.counterparty.name)).toHaveCount(0);

      await extratoPage.filtrarPor(extrato.filtroTodas);
      await expect.poll(() => ultimoParametro(api, 'type')).toBeNull();
      await expect(extratoPage.linha(DE_HOJE.counterparty.name)).toBeVisible();
      await expect(extratoPage.linha(DE_ONTEM.counterparty.name)).toBeVisible();
    });

    test('EXT-001: "Últimos 7 dias" envia startDate de até 7 dias atrás', async ({ extratoPage, api }) => {
      await extratoPage.escolherPeriodo(extrato.ultimos7Dias);

      await expect.poll(() => ultimoParametro(api, 'startDate')).toBeTruthy();
      const inicio = new Date(ultimoParametro(api, 'startDate')!);
      const seteDiasAtras = new Date(AGORA.getTime() - 8 * 24 * 60 * 60 * 1000);
      expect(inicio.getTime()).toBeGreaterThanOrEqual(seteDiasAtras.getTime());
      expect(inicio.getTime()).toBeLessThan(AGORA.getTime());
    });

    test('EXT-002: busca pelo nome da contraparte e pelo e2e encontra a linha (X14)', async ({ extratoPage, api }) => {
      await extratoPage.buscar(DE_ONTEM.counterparty.name);
      await expect.poll(() => ultimoParametro(api, 'search')).toBe(DE_ONTEM.counterparty.name);
      await expect(extratoPage.linha(DE_ONTEM.counterparty.name)).toBeVisible();
      await expect(extratoPage.linha(DE_HOJE.counterparty.name)).toHaveCount(0);

      await extratoPage.buscar(DE_ONTEM.end_to_end_id);
      await expect.poll(() => ultimoParametro(api, 'search')).toBe(DE_ONTEM.end_to_end_id);
      await expect(extratoPage.linha(DE_ONTEM.counterparty.name)).toBeVisible();
    });
  });

  test('EXT-003: a página 2 só é pedida ao rolar até o fim (X15)', async ({ page, backend, extratoPage, api }) => {
    const POR_PAGINA = 25;
    const recentes = Array.from({ length: POR_PAGINA }, (_, i) =>
      umMovimento().recebido(10 + i).com(`Pagador Recente ${String(i + 1).padStart(2, '0')}`).em('2026-12-05T13:00:00Z').build(),
    );
    const maisAntigo = umMovimento().recebido(99).com('Pagador Mais Antigo').em('2026-11-20T13:00:00Z').build();
    await page.setViewportSize({ width: 390, height: 700 });
    await entrarNoApp(page, backend);
    await backend.extratoComFiltros([...recentes, maisAntigo], { porPagina: POR_PAGINA, atrasoDasPaginasMs: 1_500 });
    const paginasPedidas = () => api.chamadasDe(API.invoices).map((c) => new URL(c.url).searchParams.get('page') ?? '1');

    await extratoPage.abrir();
    await expect(extratoPage.linha('Pagador Recente 01')).toBeVisible();
    expect(paginasPedidas(), 'página 2 antes de rolar').not.toContain('2');

    await extratoPage.rolarAte(extratoPage.linha(`Pagador Recente ${POR_PAGINA}`));

    await expect(extratoPage.carregandoMaisAntigas).toBeVisible();
    await expect(extratoPage.linha('Pagador Mais Antigo')).toBeVisible();
    expect(paginasPedidas()).toContain('2');
  });

  test('EXT-005: PIX das 23:10 de hoje aparece em "Hoje", não no dia seguinte (X6)', async ({
    page, backend, extratoPage,
  }) => {
    // Bug aberto GDX-1130: o back agrupa pela data UTC e o front confia no group.date.
    test.fail();
    // 05/12 às 23:50 em Brasília; o PIX foi às 23:10 do mesmo dia (06/12 02:10 UTC).
    await page.clock.install({ time: new Date('2026-12-06T02:50:00Z') });
    const noturno = umMovimento().enviado(7).com('Recebedor Noturno').em('2026-12-06T02:10:00Z').build();
    const deOntem = umMovimento().recebido(5).com('Pagador de Ontem').em('2026-12-04T15:00:00Z').build();
    await entrarNoApp(page, backend, { movimentos: [noturno, deOntem] });

    await extratoPage.abrir();
    const linha = extratoPage.linha('Recebedor Noturno');
    await expect(linha).toBeVisible();
    await expect(extratoPage.grupoHoje).toBeVisible();
    await expect(extratoPage.grupoOntem).toBeVisible();

    const posicaoDaLinha = await extratoPage.posicaoVertical(linha);
    expect(posicaoDaLinha, 'abaixo de "Hoje"').toBeGreaterThan(await extratoPage.posicaoVertical(extratoPage.grupoHoje));
    expect(posicaoDaLinha, 'acima de "Ontem"').toBeLessThan(await extratoPage.posicaoVertical(extratoPage.grupoOntem));
  });

  test('EXT-006: valores inválidos aparecem como "R$ —" (X10)', async ({ page, backend, extratoPage }) => {
    const torto = umMovimento().recebido(1).comValoresInvalidos().com('Pagador Torto').build();
    await entrarNoApp(page, backend, { movimentos: [torto] });

    await extratoPage.abrir();

    await expect(extratoPage.linha('Pagador Torto')).toContainText(extrato.valorInvalido);
  });

  test('EXT-007: transferência interna aparece como "Transferência enviada" e "Transferência recebida" (X9)', async ({
    page, backend, extratoPage,
  }) => {
    const enviada = umMovimento().enviado(3).pelo('INTERNAL_TRANSFER').com('Colega Destino').build();
    const recebida = umMovimento().recebido(4).pelo('INTERNAL_TRANSFER').com('Colega Origem').build();
    await entrarNoApp(page, backend, { movimentos: [enviada, recebida] });

    await extratoPage.abrir();

    await expect(extratoPage.linha('Colega Destino')).toContainText(extrato.transferenciaEnviada);
    await expect(extratoPage.linha('Colega Origem')).toContainText(extrato.transferenciaRecebida);
  });

  test('EXT-011: com a Nominal em uso, o extrato é o da Nominal, não vazio nem da Central (W1)', async ({
    page, backend, perfilPage, extratoPage, api,
  }) => {
    const daCentral = umMovimento().recebido(3).com('Pagador da Central').build();
    const daNominal = umMovimento().recebido(4).com('Pagador da Nominal').build();
    await entrarNoApp(page, backend, {
      contas: { central: { saldo: 1, movimentos: [daCentral] }, nominal: { saldo: 10, movimentos: [daNominal] } },
    });
    await perfilPage.trocarParaNominal();
    await expect(perfilPage.avisoUsandoNominal).toBeVisible();

    await extratoPage.abrir();

    await expect(extratoPage.linha('Pagador da Nominal')).toBeVisible();
    await expect(extratoPage.linha('Pagador da Central')).toHaveCount(0);
    expect(api.ultimaChamadaDe(API.invoices)?.cabecalhos[CABECALHO_DA_CONTA]).toBe(CONTEXTO_DA_CONTA.nominal);
  });
});
