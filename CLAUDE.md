# Instruções para agentes neste repositório

Este é o repositório de automação E2E do Squad QA, com vários produtos. Ao criar ou alterar testes:

- Siga a estrutura e os padrões do README: produto declarado em `produtos/<produto>/produto.ts`, login em `auth.setup.ts`, páginas via `fixtures.ts`, Page Object sem asserções, rotas e textos em arquivos próprios.
- Não altere `playwright.config.ts` nem `core/` para adicionar produto ou suíte: isso é feito no `produto.ts` e em `produtos/index.ts`.
- Credenciais só pelo `.env` (`<PRODUTO>_<PERFIL>_EMAIL/SENHA/TOTP_SECRET`). Nunca coloque senha, token ou segredo no código.
- Todo teste novo leva o ID do caso do plano de teste no título e entra na tabela do produto no README.
- Textos de tela vêm do roteiro no Linear ou do Figma. Não invente copy; se não houver fonte, registre como pendência.
- Bug real encontrado: não ajuste o teste para passar. Use `test.fail()` com o ID do card e registre no relatório.
- Rode `npm run typecheck` e `npm run test:core` antes de abrir PR.
