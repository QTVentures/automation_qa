import fs from 'node:fs';
import path from 'node:path';
import type { FullResult, Reporter, TestCase, TestResult } from '@playwright/test/reporter';
import { ANOTACAO_TELA_IGUAL, ANOTACAO_TELA_MUDOU, ANOTACAO_TELA_NOVA } from '../visual/compararTela';
import { ANOTACAO_ESCRITA_BLOQUEADA } from '../http/somenteLeitura';

type Categoria = 'erro' | 'mudou' | 'nova' | 'ok';

interface Linha {
  categoria: Categoria;
  projeto: string;
  titulo: string;
  detalhe: string[];
  imagens: { rotulo: string; arquivo: string }[];
  bloqueios: string[];
}

const ROTULOS: Record<Categoria, { titulo: string; explica: string; cor: string }> = {
  erro: {
    titulo: 'Erro: o teste falhou',
    explica: 'Algo deixou de funcionar como o caso de teste descreve. Investigar como bug (ou ajuste de seletor).',
    cor: '#c62828',
  },
  mudou: {
    titulo: 'Tela mudou: o teste passou, mas a tela está diferente da referência',
    explica:
      'O funcionamento está certo. Compare referência e atual: se for algo novo e esperado (campo, botão, ajuste de layout), ' +
      'aprove com <code>npm run visual:aprovar</code>. Se não era para mudar, é regressão visual: abra bug.',
    cor: '#ef6c00',
  },
  nova: {
    titulo: 'Referência criada nesta execução',
    explica: 'Ainda não havia foto aprovada desta tela. A de hoje virou a referência (pasta *-snapshots, só nesta máquina): confira se a tela está certa.',
    cor: '#1565c0',
  },
  ok: { titulo: 'Sem diferença', explica: 'Teste passou e a tela bate com a referência (ou o teste não compara tela).', cor: '#2e7d32' },
};

/**
 * Relatório visual: separa "algo quebrou" de "algo mudou na tela".
 * Gera relatorio-visual/index.html (abrir com `npm run visual:relatorio`).
 */
export default class RelatorioVisual implements Reporter {
  private readonly pasta: string;
  private readonly linhas = new Map<string, Linha>();

  constructor(opcoes: { pasta?: string } = {}) {
    this.pasta = path.resolve(opcoes.pasta ?? process.env.RELATORIO_VISUAL_DIR ?? 'relatorio-visual');
  }

  onBegin(): void {
    fs.rmSync(this.pasta, { recursive: true, force: true });
    fs.mkdirSync(path.join(this.pasta, 'img'), { recursive: true });
  }

  onTestEnd(teste: TestCase, resultado: TestResult): void {
    // Guarda só a última tentativa (retries).
    const projeto = teste.parent.project()?.name ?? '';
    if (/-setup$/.test(projeto) && resultado.status === 'passed') return;
    const tipos = resultado.annotations.map((a) => a.type);
    const ok = teste.outcome() === 'expected' || teste.outcome() === 'flaky';
    const categoria: Categoria = !ok
      ? 'erro'
      : tipos.includes(ANOTACAO_TELA_MUDOU)
        ? 'mudou'
        : tipos.includes(ANOTACAO_TELA_NOVA)
          ? 'nova'
          : 'ok';

    const detalhe = !ok
      ? [limpar(resultado.error?.message ?? resultado.status).split('\n').slice(0, 6).join('\n')]
      : resultado.annotations
          .filter((a) => [ANOTACAO_TELA_MUDOU, ANOTACAO_TELA_NOVA, ANOTACAO_TELA_IGUAL].includes(a.type))
          .map((a) => `${a.type === ANOTACAO_TELA_MUDOU ? 'Mudou' : a.type === ANOTACAO_TELA_NOVA ? 'Referência nova' : 'Igual'}: ${a.description ?? ''}`);

    const ehFalha = (nome: string) => nome === 'screenshot' || /test-failed/.test(nome);
    const imagens = resultado.attachments
      .filter((a) => a.contentType === 'image/png' && (a.path || a.body))
      .filter((a) => (categoria === 'erro' ? ehFalha(a.name) : categoria !== 'ok' && !ehFalha(a.name)))
      .sort((a, b) => ordemDaImagem(a.name) - ordemDaImagem(b.name))
      .map((a) => ({ rotulo: rotuloDaImagem(a.name), arquivo: this.copiar(a.path, a.body, a.name) }))
      .filter((i): i is { rotulo: string; arquivo: string } => Boolean(i.arquivo));

    this.linhas.set(teste.id, {
      categoria,
      projeto,
      titulo: teste.titlePath().slice(2).join(' › '),
      detalhe,
      imagens,
      bloqueios: resultado.annotations.filter((a) => a.type === ANOTACAO_ESCRITA_BLOQUEADA).map((a) => a.description ?? ''),
    });
  }

  onEnd(resultado: FullResult): void {
    const todas = [...this.linhas.values()];
    if (!todas.length) return;
    const por = (c: Categoria) => todas.filter((l) => l.categoria === c);
    const contagem = (Object.keys(ROTULOS) as Categoria[]).map((c) => [c, por(c).length] as const);

    const secoes = (['erro', 'mudou', 'nova'] as Categoria[])
      .filter((c) => por(c).length)
      .map((c) => secao(c, por(c)))
      .join('\n');
    const bloqueios = todas.filter((l) => l.bloqueios.length);

    const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">
<title>Relatório visual</title><style>
body{font:14px/1.5 system-ui,sans-serif;margin:24px;color:#222;max-width:1400px}
h1{margin:0 0 4px}.resumo{display:flex;gap:12px;margin:16px 0 24px;flex-wrap:wrap}
.card{border-radius:8px;padding:10px 16px;color:#fff;min-width:150px}.card b{font-size:24px;display:block}
section{margin-bottom:32px}section>h2{border-left:6px solid;padding-left:10px}
.teste{border:1px solid #ddd;border-radius:8px;padding:12px;margin:12px 0}
.teste h3{margin:0 0 6px;font-size:15px}.proj{color:#666;font-weight:normal}
pre{background:#f6f6f6;padding:8px;white-space:pre-wrap;margin:6px 0}
.imgs{display:flex;gap:10px;flex-wrap:wrap}.imgs figure{margin:0;flex:1;min-width:280px}
.imgs img{width:100%;max-height:480px;object-fit:contain;object-position:top left;border:1px solid #ccc;cursor:zoom-in}figcaption{font-weight:600;margin-bottom:4px}
code{background:#eee;padding:1px 4px;border-radius:3px}
</style></head><body>
<h1>Relatório visual</h1>
<div>${new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })} · execução: ${resultado.status}</div>
<div class="resumo">${contagem
      .map(([c, n]) => `<div class="card" style="background:${ROTULOS[c].cor}"><b>${n}</b>${ROTULOS[c].titulo.split(':')[0]}</div>`)
      .join('')}</div>
${secoes || '<p>Nenhum erro e nenhuma mudança de tela. 🎉</p>'}
${
  bloqueios.length
    ? `<section><h2 style="border-color:#6a1b9a">Escritas bloqueadas (modo somente leitura)</h2>
<p>Requisições de gravação que o teste disparou e a trava abortou antes de sair da máquina.</p>
${bloqueios.map((l) => `<div class="teste"><h3>${esc(l.titulo)} <span class="proj">(${esc(l.projeto)})</span></h3><pre>${esc(l.bloqueios.join('\n'))}</pre></div>`).join('')}</section>`
    : ''
}
</body></html>`;
    fs.writeFileSync(path.join(this.pasta, 'index.html'), html);

    const resumo = contagem.map(([c, n]) => `${ROTULOS[c].titulo.split(':')[0]}: ${n}`).join(' · ');
    console.log(`\n[relatório visual] ${resumo}\n[relatório visual] abra com: npm run visual:relatorio\n`);
  }

  printsToStdio(): boolean {
    return false;
  }

  private copiar(origem: string | undefined, corpo: Buffer | undefined, nome: string): string {
    const base = path.basename(origem ?? nome).replace(/[^\w.-]/g, '_');
    const destino = `img/${this.linhas.size}-${Math.random().toString(36).slice(2, 8)}-${base}`;
    if (origem && fs.existsSync(origem)) fs.copyFileSync(origem, path.join(this.pasta, destino));
    else if (corpo) fs.writeFileSync(path.join(this.pasta, destino), corpo);
    else return '';
    return destino;
  }
}

function secao(c: Categoria, linhas: Linha[]): string {
  const r = ROTULOS[c];
  return `<section><h2 style="border-color:${r.cor}">${r.titulo} (${linhas.length})</h2><p>${r.explica}</p>
${linhas
  .map(
    (l) => `<div class="teste"><h3>${esc(l.titulo)} <span class="proj">(${esc(l.projeto)})</span></h3>
${l.detalhe.length ? `<pre>${esc(l.detalhe.join('\n'))}</pre>` : ''}
<div class="imgs">${l.imagens
      .map((i) => `<figure><figcaption>${esc(i.rotulo)}</figcaption><a href="${i.arquivo}" target="_blank"><img src="${i.arquivo}" loading="lazy"></a></figure>`)
      .join('')}</div></div>`,
  )
  .join('\n')}</section>`;
}

function ordemDaImagem(nome: string): number {
  if (/-actual\.png$/.test(nome)) return 1;
  if (/-diff\.png$/.test(nome)) return 2;
  return 0;
}

function rotuloDaImagem(nome: string): string {
  if (/-actual\.png$/.test(nome)) return 'Tela atual';
  if (/-diff\.png$/.test(nome)) return 'Diferença (em vermelho)';
  if (/-referencia-nova\.png$/.test(nome)) return 'Referência criada agora';
  if (nome === 'screenshot' || /test-failed/.test(nome)) return 'Tela no momento da falha';
  return 'Referência aprovada';
}

function limpar(texto: string): string {
  return texto.replace(/\u001b\[[0-9;]*m/g, '');
}

function esc(texto: string): string {
  return texto.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]!);
}
