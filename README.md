# automation_qa

Suíte de automação E2E do **Squad QA**, em Playwright + TypeScript. Um repositório para todos os produtos: uma base comum (`core/`) e uma pasta por produto (`produtos/<produto>/`). É a suíte que os QAs de ambiente de teste usam no **regressivo** antes de todo deploy.

## Primeiros passos

```bash
npm install
npx playwright install --with-deps chromium
cp .env.example .env        # preencha as credenciais dos produtos que vai rodar
```

```bash
npm test                    # tudo que tiver credencial no .env
npm run test:brcpix         # um produto
npm run test:globaldex
npm run test:smoke          # caminhos felizes críticos (@smoke)
npm run test:regressivo     # tudo que tem @regressivo
npm run test:ui             # modo interativo do Playwright
npm run report              # relatório HTML (trace, vídeo e print das falhas)
npm run typecheck
```

## Fluxo de branches (git flow)

| Branch | Para quê | Recebe código de |
| -- | -- | -- |
| `main` | Suíte validada, usada no regressivo antes do deploy | `develop` (ou `hotfix/*`), por pull request |
| `develop` | Integração do trabalho do time | `feature/*`, por pull request |
| `feature/<produto>-<assunto>` | Trabalho do dia a dia (ex.: `feature/globaldex-fluxos-p0`) | sai da `develop` |
| `hotfix/<assunto>` | Correção urgente na suíte da `main` | sai da `main` e volta para `main` e `develop` |

```bash
git switch develop && git pull
git switch -c feature/brcpix-cobrancas     # nova frente de trabalho
# ... commits ...
git push -u origin feature/brcpix-cobrancas  # depois abra o PR para a develop
```

Antes de abrir o PR: `npm run typecheck` e `npm run test:core`. O CI roda em todo PR e em push na `develop` e na `main`.

## Credenciais (.env)

Toda credencial vem do `.env` (local) ou dos *secrets* do GitHub (CI), com o mesmo nome:

```
<PRODUTO>_<PERFIL>_EMAIL
<PRODUTO>_<PERFIL>_SENHA
<PRODUTO>_<PERFIL>_TOTP_SECRET   # opcional: segredo do autenticador, gera o código 2FA sozinho
```

O perfil padrão é `PADRAO` (ex.: `BRCPIX_PADRAO_EMAIL`). Para testar outro perfil (admin, operador), basta adicionar o bloco `BRCPIX_ADMIN_*` e declarar a suíte no `produto.ts`.

Uma suíte cujo perfil não tem credencial no `.env` **não roda**, e o terminal mostra qual variável falta. Assim dá para rodar só os produtos que você tem configurados.

O login de cada perfil acontece **uma vez** por execução (projeto `<produto>-setup`), e a sessão fica salva em `.auth/` (fora do Git). Os testes já começam logados. Para um teste sem login, use `test.use({ storageState: SEM_SESSAO })`.

## Estrutura

```
playwright.config.ts          monta os projetos a partir de produtos/index.ts (não muda por produto)
core/                         base comum a todos os produtos
├── config/produto.ts         DefinicaoDeProduto + projetosDo(): setup de login e projetos por suíte
├── config/credenciais.ts     lê <PRODUTO>_<PERFIL>_* do .env
├── auth/loginDosPerfis.ts    salva a sessão de cada perfil (o produto só diz COMO entrar)
├── auth/sessao.ts            SEM_SESSAO e caminho das sessões salvas
├── auth/totp.ts              código 2FA a partir do segredo
├── http/ApiMock.ts           simula o back (page.route), registra payload e ordem das chamadas
├── ui/campos.ts, dinheiro.ts utilitários de tela e de valores em reais
└── tests/                    testes da própria base

produtos/
├── index.ts                  lista de produtos ativos
└── <produto>/
    ├── produto.ts            nome, URL (do .env) e suítes (pasta + perfil)
    ├── auth.setup.ts         como fazer login nesse produto
    ├── fixtures.ts           injeta páginas e dados nas specs
    ├── pages/                Page Objects, um por tela
    ├── rotas.ts / textos.ts  rotas e textos de tela num lugar só
    ├── data/                 massas de dados e dados da conta de teste
    ├── api/, flows/          (opcional) back simulado e fluxos repetidos
    └── tests/                specs, com o ID do caso no título
```

## Adicionar um produto novo

1. Crie `produtos/<produto>/produto.ts`:
   ```ts
   export const meuProduto: DefinicaoDeProduto = {
     nome: 'meuproduto',
     baseUrl: process.env.MEUPRODUTO_BASE_URL || 'https://...',
     pasta: __dirname,
     suites: [{ sufixo: '', pasta: 'tests', perfil: PERFIL_PADRAO }],
   };
   ```
2. Crie `auth.setup.ts` com `salvarSessaoDosPerfis('meuproduto', async (page, credenciais) => { ... })`.
3. Crie `fixtures.ts`, `pages/` e `tests/` seguindo o BrcPix.
4. Registre em `produtos/index.ts`, adicione as variáveis no `.env.example` e os secrets no workflow.

Nenhuma mudança em `playwright.config.ts` ou em `core/`.

## Padrões do código

- **Page Object**: a página expõe localizadores e ações; **as asserções ficam na spec**.
- **Fixtures**: a spec recebe páginas, conta e back prontos por parâmetro.
- **Strategy**: cada produto só informa como entrar; o `core` cuida de perfis, sessões e projetos.
- **Builder / Facade**: massas válidas por padrão; `BackendSimulado` e `flows/` escondem detalhes repetidos.
- Localizadores por acessibilidade (`getByRole`, rótulo, texto) sempre que possível. Seletores CSS existentes que já funcionam no app ficam até termos `data-testid`.
- Sem `waitForTimeout` e sem URL fixa: só asserções com espera automática e rotas de `rotas.ts`.
- Título = ID do caso + comportamento (`CT-L04 | Triste — Senha errada...`).
- Bug aberto vira `test.fail()` com o ID do card num comentário.
- Tags: `@smoke`, `@regressivo`, `@stage`, uma por produto (`@brcpix`) e uma por módulo (`@pix`).

---

## BrcPix

Testes contra o app real (`brcpix.to`), logados com `BRCPIX_PADRAO_*`. Migrados do repositório `liaqa-qvt/test_automation_brcpix` com os mesmos IDs de caso.

| Módulo | Spec | Casos |
| -- | -- | -- |
| Login | `login.spec.ts` | CT-L01 a L05 |
| Acesso sem login | `acesso-sem-sessao.spec.ts` | CT-P06, S07, T09, CB08, H07, CL07, CAT08, CHK09, COM07, IND07, CNT04, CAR07, INT05, BOT06, DOC06 |
| Painel | `painel.spec.ts` | CT-P01 a P05 |
| Swap | `swap.spec.ts` | CT-S01 a S06 |
| Transferências | `transferencias.spec.ts` | CT-T01 a T08 |
| Cobranças | `cobrancas.spec.ts` | CT-CB01 a CB07 |
| Histórico | `historico.spec.ts` | CT-H01 a H06 |
| Clientes | `clientes.spec.ts` | CT-CL01 a CL06 |
| Catálogo | `catalogo.spec.ts` | CT-CAT01 a CAT07 |
| Checkout | `checkout.spec.ts` | CT-CHK01 a CHK08 |
| Comissões e Indicações | `comissoes.spec.ts` | CT-COM01 a COM06, CT-IND01 a IND06 |
| Contas e Carteira | `contas-carteira.spec.ts` | CT-CNT01 a CNT03, CT-CAR01 a CAR06 |
| Integrações | `integracoes.spec.ts` | CT-INT01 a INT04 |
| Bots Telegram | `bots-telegram.spec.ts` | CT-BOT01 a BOT05 |
| Documentação | `documentacao.spec.ts` | CT-DOC01 a DOC05 |
| Perfil | `perfil.spec.ts` | CT-PRF01 a PRF09 |

Vários casos dependem do estado da conta de teste (saldo zerado, sem clientes, com indicados pendentes): estão comentados na spec. Dados da conta (ex.: CNPJ da chave PIX) ficam em `data/contaDeTeste.ts`.

## GlobalDex

Duas suítes:
- **`globaldex`** (`tests/mock`): front publicado com a API **simulada** pelo `ApiMock`. Determinística (força recusa, status em sequência, timeout) e não move dinheiro.
- **`globaldex-stage`** (`tests/stage`): fumaça só de leitura com login real (`GLOBALDEX_PADRAO_*`, com 2FA gerado do `TOTP_SECRET`).

Plano: **Plano de Testes - Globadex** (Notion, Documenta), 240 casos. Roteiros: épico **GDX-1095** (F01–F28).

| Caso | Fluxo (Linear) | Spec | Situação |
| -- | -- | -- | -- |
| LOG-001 a 008, LOG-010 | F01 · GDX-1098 | `mock/login/login.spec.ts` | Escrito |
| PIX-001 a 006, 009, 010, 012 a 015 | F07 · GDX-1108 | `mock/pix/pix-chave.spec.ts` | Escrito |
| PIX-003 (`/pix/pay` sem id) | F07 · GDX-1108 | `mock/pix/pix-chave.spec.ts` | `test.fail` — bug GDX-1101 (item 2) |
| PIX-021, 023, 027 | F08 · GDX-1109 | `mock/pix/pix-copia-e-cola.spec.ts` | Escrito |
| PIX-022 (recusa e dinâmico sem documento) | F08 · GDX-1109 | `mock/pix/pix-copia-e-cola.spec.ts` | `test.fail` — bug GDX-1096 |
| PIX-029, 030, 031, 032 | F10 · GDX-1111 | `mock/pix/pix-arroba.spec.ts` | Escrito |
| BOL-001, 003 a 008, 011, 013 | F12 · GDX-1113 | `mock/boleto/boleto.spec.ts` | Escrito |
| BOL-009, BOL-010 | F12 · GDX-1113 | `mock/boleto/boleto.spec.ts` | `test.fail` — bug GDX-1097 |
| CTA-001 a 005, 007 a 010 | F06 · GDX-1107 | `mock/conta/troca-de-conta.spec.ts` | Escrito |
| CTA-012 | F06 · GDX-1107 | `mock/conta/troca-de-conta.spec.ts` | `test.fail` — bug GDX-1099 |
| PIX-034, HOM-004 (celular e desktop) | F11 · GDX-1112 | `mock/extrato/pix-recusado.spec.ts` | Escrito |
| PIX-036 | F11 · GDX-1112 | `mock/extrato/pix-recusado.spec.ts` | `test.fail` — bug GDX-1101 (item 1) |
| REC-001, 002, 004, 005, 006 | F14 · GDX-1115 | `mock/receber/cobranca-pix.spec.ts` | Escrito |
| EXT-001, 002, 003, 006, 007, 011 | F17 · GDX-1118 | `mock/extrato/extrato.spec.ts` | Escrito |
| EXT-005 | F17 · GDX-1118 | `mock/extrato/extrato.spec.ts` | `test.fail` — bug GDX-1130 |
| EXT-012, 015, 007, DEV-012 | F18 · GDX-1119 | `mock/extrato/comprovante.spec.ts` | Escrito |
| DEV-001 a 011 | F20 · GDX-1121 | `mock/devolucao/estorno.spec.ts` | Escrito |
| ENC-001, 002, 004, 006 a 010 | F26 · GDX-1127 | `mock/encerramento/encerramento.spec.ts` | Escrito |
| ENC-003 | F26 · GDX-1127 | `mock/encerramento/encerramento.spec.ts` | `test.fail` — bug GDX-1131 |
| LOG-001, TRV-005 (stage) | F01 | `stage/sessao.spec.ts` | Escrito |
| PIX-007 | F07 | — | Manual: clipboard só no aparelho |
| PIX-025, BOL-014 | F09, F13 | — | Parcial: câmera precisa de vídeo falso ou aparelho |
| REC-003 | F14 | — | Pendente: troca para "Pago" depende do socket `INVOICE_PAID`, que o `ApiMock` não simula |
| REC-015 | F16 (bug GDX-1100) | — | Pendente: não há endpoint de cancelar para o teste exigir |
| CTA-006, CTA-011, EXT-004, EXT-008 a 010, EXT-014, ENC-005, ENC-011, ENC-012 | F06, F17, F18, F26 | — | Próxima leva (EXT-008 já coberto pela recarga no PIX-001 e no DEV-001) |
| PIX-024, 033, BOL-002, 012, 015, 016 | F08, F10, F12 | — | Próxima leva |

Casos em `test.fail` **devem falhar** enquanto o bug estiver aberto. Quando o dev corrigir, o Playwright acusa "passou inesperadamente": aí é só tirar o `test.fail()` da spec.

Os geradores de dados ficam em `core/dados/`: `brCodeEstatico`, `brCodeDinamico` e `comCrcErrado` montam BR Codes com CRC16 correto, e `umBoleto` monta linhas digitáveis com os dígitos verificadores certos.

### Pendências da GlobalDex

- Primeira execução contra o stage para ajustar seletores.
- Conferir o formato das respostas em `data/massas.ts` com os mocks do `gdx-banking` ou com o stage.
- Conferir os textos de `textos.ts` no Figma "Globaldex - Conta Internacional".
- Pontos marcados "conferir" nos cards: status do 2FA errado no login (403 × 401), `/send/review` com código errado (PIX-014), onde aparece o EST-11 (PIX-010), validação do texto inválido no front ou no back (PIX-006), mensagem do dígito verificador errado no boleto (BOL-003), código de erro do boleto vencido no `/bank-slip/verify` (BOL-004).
- A consulta `/pix/preview` recebe os dados do recebedor na raiz e em `details` (os cards citam os dois); confirmar o formato real.
- Conferir se `/pay/pix-code` abre direto pela URL (no app, chega-se por "Digitar código" no leitor de QR).
- Pedir `data-testid` para os campos de código 2FA e de valor do PIX.
- **Ids de invoice em UUID**: o "Pronto!" só espera o status quando o `/pix/pay` devolve um UUID (GDX-1101). As massas passaram a usar UUID; confirmar o formato do id na Nominal e na SJ.
- **Lote 2 (F06, F11, F14, F17, F18, F20, F26)** — conferir com o back ou o stage:
  - Formato do `GET /invoices`: `data[].date` + `data[].transactions`, `page`, `totalPages`. As massas agrupam pela data UTC, como o back faz hoje (GDX-1130).
  - Campos do movimento e do `GET /invoices/info/:id`: só `requested_amount`, `final_amount`, `created_at` e os status vêm dos cards. `type` (credit/debit), `method` (PIX, INTERNAL_TRANSFER, BANK_SLIP), `amount`, `fee`, `end_to_end_id` e `counterparty` são suposição. Status do recebimento já devolvido (`REFUNDED`) e da cobrança não paga (`PENDING`) também.
  - Rótulo do status `IGNORED` no extrato (o teste confere só "PIX não enviado") e como o "Reembolso parcial" vem do back (o teste não cobre).
  - F06: corpo do `/nominal/onboarding/status` (`{ status: 'ACTIVE' }`), campo `central_account_enabled` no `/users/logged`, resposta do `/account/balance` com a Nominal recusada (o mock usa 502 `PROVIDER_ERROR`), como fechar a folha "Escolha a conta" (o teste usa Esc) e qual instituição a revisão deve mostrar na Nominal (CTA-012 só exige que não seja a fixa do GDX-1099). O seletor depende de `VITE_CENTRAL_ACCOUNT_ENABLED` no build publicado.
  - F14: resposta do `POST /invoices` (`id`, `amount`, `qr_code_text`, `qr_code_image`), endpoints que `/receive/charges` chama (REC-006) e suporte a socket no `ApiMock` para o REC-003.
  - F17: texto do estado de erro do extrato (EXT-010, "conferir" no card); formato de `startDate` (o teste aceita qualquer data dos últimos 7 dias); se os filtros são botões ou abas.
  - F18: não há caso próprio no plano para o comprovante de PIX recebido (ficou no EXT-012); nomes dos botões de copiar ID e e2e ("ID copiado" / "e2e copiado" não automatizados); download do comprovante no runner (D-14).
  - F20: só o 409 do estorno repetido vem do card; status e `code` de código errado (401), saldo insuficiente (422), banco recusou (502) e rate limit (429) são suposição (`RECUSAS_DE_ESTORNO` em `data/massas.ts`); nome exato do botão "confirmar"; resposta de sucesso do `/pix/refund/:invoiceId`.
  - F26: `status` do pedido aberto sem chave (o mock usa `OPEN`), corpo das respostas do `payout-key` e do `payout`, botão que envia a chave (o roteiro não diz: o teste usa Enter), nome do botão "confirmar" do código e o aviso de PENDING_REVIEW (ENC-009 cobre só o APPROVED). Comportamento sem pedido aberto (409) segue em aberto (D-10).
  - Linhas do extrato e da Home, blocos do comprovante e campos de chave e código no encerramento são achados pela estrutura (`li`, `a`, `button`, ancestral do rótulo): pedir `data-testid`.
