import type { Locator, Page } from '@playwright/test';
import { ROTAS } from '../rotas';

export class CatalogoPage {
  readonly titulo: Locator;
  readonly btnNovoProduto: Locator;
  readonly linkCatalogo: Locator;
  readonly btnCopiarLink: Locator;
  readonly btnVisualizarLink: Locator;
  readonly tabela: Locator;
  readonly linhasTabela: Locator;
  readonly badgeAtivo: Locator;

  constructor(private readonly page: Page) {
    this.titulo            = page.locator('h1', { hasText: 'Produtos' });
    this.btnNovoProduto    = page.locator('button', { hasText: 'Novo produto' }).first();
    this.linkCatalogo      = page.locator('p.font-mono.text-xs', { hasText: 'brcpix.to/catalog/' });
    this.btnCopiarLink     = page.locator('button', { hasText: 'Copiar' });
    this.btnVisualizarLink = page.locator('a', { hasText: 'Visualizar' });
    this.tabela            = page.locator('table');
    this.linhasTabela      = page.locator('tbody tr');
    this.badgeAtivo        = page.locator('[data-slot="badge"]', { hasText: 'Ativo' }).first();
  }

  async abrir() { await this.page.goto(ROTAS.catalogo); }
}
