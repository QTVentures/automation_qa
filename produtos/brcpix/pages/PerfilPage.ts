import type { Locator, Page } from '@playwright/test';
import { ROTAS } from '../rotas';

export type AbaDoPerfil = 'Conta' | 'Segurança' | 'Notificações';

/**
 * Meu perfil (/painel/perfil).
 * As abas são achadas por trecho do texto ("eguran", "otifica") porque a
 * versão anterior registrou falha com os acentos; manter até confirmar no app.
 */
export class PerfilPage {
  readonly titulo: Locator;
  readonly abaContaBtn: Locator;
  readonly abaSegurancaBtn: Locator;
  readonly abaNotificacoesBtn: Locator;
  readonly idConta: Locator;
  readonly btnAtualizar: Locator;
  readonly badgeSessaoAtiva: Locator;
  readonly conteudoSeguranca: Locator;
  readonly conteudoNotificacoes: Locator;

  constructor(private readonly page: Page) {
    this.titulo             = page.locator('h1').first();
    this.abaContaBtn        = page.locator('button:has-text("Conta")').first();
    this.abaSegurancaBtn    = page.locator('button:has-text("eguran")').first();
    this.abaNotificacoesBtn = page.locator('button:has-text("otifica")').first();
    this.idConta            = page.locator('.font-mono').first();
    this.btnAtualizar       = page.getByRole('button').filter({ has: page.locator('svg.lucide-refresh-cw') }).first();
    this.badgeSessaoAtiva   = page.locator(':has-text("Ativa"), :has-text("Sessão")').last();
    this.conteudoSeguranca  = page.locator(':has-text("senha"), :has-text("Senha"), :has-text("2FA"), :has-text("autenti")').first();
    this.conteudoNotificacoes = page.locator(':has-text("notif"), :has-text("Notif"), :has-text("e-mail"), :has-text("push")').first();
  }

  async abrir() {
    await this.page.goto(ROTAS.perfil);
    await this.titulo.waitFor();
  }

  emailDaConta(email: string): Locator {
    return this.page.getByText(email).first();
  }

  async abrirAba(aba: AbaDoPerfil) {
    const botoes: Record<AbaDoPerfil, Locator> = {
      'Conta': this.abaContaBtn,
      'Segurança': this.abaSegurancaBtn,
      'Notificações': this.abaNotificacoesBtn,
    };
    await botoes[aba].click();
  }

  /** A aba ativa é marcada só por classe CSS ("primary") no app hoje: não há aria-selected. */
  async abaContaEstaAtiva(): Promise<boolean> {
    for (const botao of await this.page.locator('button:has-text("Conta")').all()) {
      if ((await botao.getAttribute('class'))?.includes('primary')) return true;
    }
    return false;
  }
}
