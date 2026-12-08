import { test, expect } from '../fixtures';

test.describe('Bots Telegram', { tag: ['@regressivo', '@brcpix', '@telegram'] }, () => {
  test.beforeEach(async ({ botsTelegramPage }) => {
    await botsTelegramPage.abrir();
  });

  test('CT-BOT01 | Feliz — Título "Bots Telegram" visível', async ({ botsTelegramPage }) => {
    await expect(botsTelegramPage.titulo).toBeVisible();
  });

  test('CT-BOT02 | Feliz — Tab "Bots Telegram" ativa por padrão', async ({ botsTelegramPage }) => {
    await expect(botsTelegramPage.tabListaBots).toHaveAttribute('aria-selected', 'true');
  });

  test('CT-BOT03 | Feliz — Tab "Novo bot" visível', async ({ botsTelegramPage }) => {
    await expect(botsTelegramPage.tabNovoBot).toBeVisible();
  });

  // Depende da conta de teste não ter bots.
  test('CT-BOT04 | Feliz — Estado vazio exibe mensagem correta', async ({ botsTelegramPage }) => {
    await expect(botsTelegramPage.mensagemVazia).toBeVisible();
  });

  test('CT-BOT05 | Feliz — Clicar "Novo bot" ativa a tab', async ({ botsTelegramPage }) => {
    await botsTelegramPage.tabNovoBot.click();
    await expect(botsTelegramPage.tabNovoBot).toHaveAttribute('aria-selected', 'true');
  });
});
