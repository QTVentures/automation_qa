import { test, expect } from '../fixtures';

test.describe('Meu Perfil', { tag: ['@regressivo', '@brcpix', '@perfil'] }, () => {
  test.beforeEach(async ({ perfilPage }) => {
    await perfilPage.abrir();
  });

  test('CT-PRF01 | Feliz — Título da página exibido', async ({ perfilPage }) => {
    await expect(perfilPage.titulo).toBeVisible();
  });

  test('CT-PRF02 | Feliz — Abas Conta, Segurança e Notificações existem', async ({ perfilPage }) => {
    await expect(perfilPage.abaContaBtn).toBeAttached();
    await expect(perfilPage.abaSegurancaBtn).toBeAttached();
    await expect(perfilPage.abaNotificacoesBtn).toBeAttached();
  });

  test('CT-PRF03 | Feliz — Aba "Conta" ativa por padrão', async ({ perfilPage }) => {
    await expect.poll(() => perfilPage.abaContaEstaAtiva()).toBe(true);
  });

  test('CT-PRF04 | Feliz — E-mail da conta exibido', async ({ perfilPage, conta }) => {
    await expect(perfilPage.emailDaConta(conta.email)).toBeAttached();
  });

  test('CT-PRF05 | Feliz — ID da conta exibido', async ({ perfilPage }) => {
    await expect(perfilPage.idConta).toBeAttached();
  });

  test('CT-PRF06 | Feliz — Botão de atualizar visível', async ({ perfilPage }) => {
    await expect(perfilPage.btnAtualizar).toBeAttached();
  });

  test('CT-PRF07 | Feliz — Sessão ativa exibida', async ({ perfilPage }) => {
    await expect(perfilPage.badgeSessaoAtiva).toBeAttached();
  });

  test('CT-PRF08 | Feliz — Navegar para a aba Segurança', async ({ perfilPage }) => {
    await perfilPage.abrirAba('Segurança');
    await expect(perfilPage.conteudoSeguranca).toBeAttached();
  });

  test('CT-PRF09 | Feliz — Navegar para a aba Notificações', async ({ perfilPage }) => {
    await perfilPage.abrirAba('Notificações');
    await expect(perfilPage.conteudoNotificacoes).toBeAttached();
  });
});
