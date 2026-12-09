import { test, expect } from '../../../fixtures';
import { API } from '../../../api/endpoints';
import { CONTA_SIMULADA } from '../../../data/massas';
import { URL_DA_HOME } from '../../../flows/sessao';
import { TEXTOS } from '../../../textos';

const { login, doisFatores, rotas } = TEXTOS;
const URL_DO_ENTRAR = new RegExp(`${rotas.entrar}$`);

/** F01 · Login com e-mail, senha e 2FA (GDX-1098). */
test.describe('Login', { tag: ['@regressivo', '@globaldex', '@login'] }, () => {
  // O `backend` precisa vir no beforeEach: as fixtures pedidas só pelo teste
  // são montadas depois do beforeEach, e a tela do Entrar abriria sem a simulação.
  test.beforeEach(async ({ backend, entrarPage }) => {
    await backend.aplicativoNoAr();
    await entrarPage.abrir();
  });

  test('LOG-002: campos vazios mostram as duas validações sem chamar o back', async ({ entrarPage, page, api }) => {
    await test.step('Quando toco em Entrar com os campos vazios', async () => {
      await entrarPage.botaoEntrar.click();
    });
    await test.step('Então vejo "Informe seu e-mail" e "Informe sua senha"', async () => {
      await expect(page.getByText(login.informeEmail)).toBeVisible();
      await expect(page.getByText(login.informeSenha)).toBeVisible();
      expect(api.chamadasDe(API.login)).toHaveLength(0);
    });
  });

  test('LOG-003: e-mail sem arroba é recusado', async ({ entrarPage, page }) => {
    await test.step('Quando digito um e-mail sem @ e tento entrar', async () => {
      await entrarPage.entrarCom('qa.globaldex.test', CONTA_SIMULADA.senha);
    });
    await test.step('Então vejo "E-mail inválido"', async () => {
      await expect(page.getByText(login.emailInvalido)).toBeVisible();
    });
  });

  test('LOG-001: conta sem 2FA entra e abre a Home', { tag: '@smoke' }, async ({ entrarPage, backend, page, api }) => {
    await test.step('Dado uma conta ACTIVE sem 2FA', async () => {
      await backend.loginSemDoisFatores();
      await backend.contaLogada();
    });
    await test.step('Quando entro com e-mail e senha válidos', async () => {
      await entrarPage.entrarCom(CONTA_SIMULADA.email, CONTA_SIMULADA.senha);
    });
    await test.step('Então a Home abre e os dados da conta são carregados', async () => {
      await expect(page).toHaveURL(URL_DA_HOME);
      expect(api.ultimaChamadaDe(API.login)?.corpo).toMatchObject({
        email: CONTA_SIMULADA.email,
        password: CONTA_SIMULADA.senha,
      });
      expect(api.chamadasDe(API.usuarioLogado).length).toBeGreaterThan(0);
      expect(api.chamadasDe(API.saldo).length).toBeGreaterThan(0);
    });
  });

  test('LOG-004: senha errada avisa sem abrir "Sua sessão expirou"', async ({ entrarPage, backend, page }) => {
    await test.step('Dado que o back recusa as credenciais (401)', async () => {
      await backend.loginComSenhaErrada();
    });
    await test.step('Quando entro com a senha errada', async () => {
      await entrarPage.entrarCom(CONTA_SIMULADA.email, 'senha-errada');
    });
    await test.step('Então vejo o aviso de credenciais e continuo no Entrar', async () => {
      await expect(page.getByText(login.credenciaisInvalidas)).toBeVisible();
      await expect(page.getByText(login.sessaoExpirada)).toHaveCount(0);
      await expect(page).toHaveURL(URL_DO_ENTRAR);
    });
  });

  test.describe('com 2FA', () => {
    test('LOG-005: código correto envia o challengeToken e abre a Home', async ({ entrarPage, doisFatoresPage, backend, page, api }) => {
      await test.step('Dado uma conta com 2FA ativo', async () => {
        await backend.loginComDoisFatores(['certo']);
        await backend.contaLogada();
      });
      await test.step('Quando entro e informo o código do autenticador', async () => {
        await entrarPage.entrarCom(CONTA_SIMULADA.email, CONTA_SIMULADA.senha);
        await expect(doisFatoresPage.titulo).toBeVisible();
        await expect(page.getByText(doisFatores.instrucao)).toBeVisible();
        await doisFatoresPage.informarCodigo(CONTA_SIMULADA.codigoDoisFatores);
      });
      await test.step('Então o segundo login leva challengeToken e code, e a Home abre', async () => {
        await expect(page).toHaveURL(URL_DA_HOME);
        expect(api.ultimaChamadaDe(API.login)?.corpo).toMatchObject({
          email: CONTA_SIMULADA.email,
          challengeToken: expect.any(String),
          code: CONTA_SIMULADA.codigoDoisFatores,
        });
      });
    });

    test('LOG-006: código com menos de 6 dígitos não é enviado', async ({ entrarPage, doisFatoresPage, backend, page, api }) => {
      await backend.loginComDoisFatores();
      await entrarPage.entrarCom(CONTA_SIMULADA.email, CONTA_SIMULADA.senha);

      await doisFatoresPage.informarCodigo('12345');

      await expect(page.getByText(doisFatores.codigoCurto)).toBeVisible();
      expect(api.chamadasDe(API.login)).toHaveLength(1);
    });

    test('LOG-007: código errado avisa e limpa o campo', async ({ entrarPage, doisFatoresPage, backend, page }) => {
      await backend.loginComDoisFatores(['errado']);
      await entrarPage.entrarCom(CONTA_SIMULADA.email, CONTA_SIMULADA.senha);

      await doisFatoresPage.informarCodigo('000000');

      await expect(page.getByText(doisFatores.codigoInvalido)).toBeVisible();
      await expect(doisFatoresPage.campoCodigo).toHaveValue('');
    });

    test('LOG-008: três códigos errados voltam para o Entrar', async ({ entrarPage, doisFatoresPage, backend, page }) => {
      await backend.loginComDoisFatores(['errado', 'errado', 'errado']);
      await entrarPage.entrarCom(CONTA_SIMULADA.email, CONTA_SIMULADA.senha);

      for (let tentativa = 1; tentativa <= 3; tentativa++) {
        await test.step(`Tentativa ${tentativa} com código errado`, async () => {
          await doisFatoresPage.informarCodigo('000000');
        });
      }

      await expect(page.getByText(doisFatores.muitasTentativas)).toBeVisible();
      await expect(page).toHaveURL(URL_DO_ENTRAR);
    });
  });

  test('LOG-010: abrir /two-factor direto pela URL volta para o Entrar', async ({ page }) => {
    await page.goto(rotas.doisFatores);
    await expect(page).toHaveURL(URL_DO_ENTRAR);
  });
});
