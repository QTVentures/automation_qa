import { test, expect } from '../../fixtures';
import { tomPredominante } from '../../pages/componentes/cores';

/**
 * Planos da plataforma (plano: FAT-003; VTC-42; regressão QTV-1782, concluída).
 * Precisa de ao menos um plano "Disponível" e "No gateway" e de perfil com acesso à Plataforma.
 * Fora do regressivo de produção: a conta ADMIN_PROD não vê o menu Plataforma (13/12).
 */
test.describe('Plataforma · Planos', { tag: ['@regressivo', '@verticos', '@plataforma'] }, () => {
  test('FAT-003 | Feliz — Badge "No gateway" em azul, diferente do verde de "Disponível"', async ({ planosPage }) => {
    await planosPage.abrir();
    await expect(planosPage.badgeNoGateway).toBeVisible();
    await expect(planosPage.badgeDisponivel).toBeVisible();

    const noGateway = await planosPage.coresDoBadge(planosPage.badgeNoGateway);
    const disponivel = await planosPage.coresDoBadge(planosPage.badgeDisponivel);

    expect(noGateway, 'as duas badges não podem ter as mesmas cores').not.toEqual(disponivel);
    expect([tomPredominante(noGateway.fundo), tomPredominante(noGateway.texto)]).toContain('azul');
  });
});
