# CatálogoPro — README

Resumo
- Aplicação web simples para montar listas de pedidos/propostas (frontend estático + backend em memória para testes).
- Implementações importantes nesta branch/local:
  - Override de `valor final` por item no carrinho (manual).
  - Edição manual de quantidade ao clicar no número no carrinho.
  - Geração de PDF com separação visual (barras verticais) entre imagem / descrição / preços; usa override quando presente.

Estrutura do repositório
- `index.html`, `script.js`, `style.css` — frontend principal (client-side).
- `Backend/` — servidor Express simples (em memória) usado apenas para testes locais.
  - `servers.js` — ponto de entrada do backend.
  - `Route/`, `Controllers/`, `models/`, `middleware/` — estrutura MVC básica.
- `firestore.rules`, `storage.rules`, `firebase.json` — config do Firebase para deploy (hosting + Firestore + Storage).

Principais funcionalidades implementadas
- Override por linha (carrinho):
  - Cada item do carrinho agora tem um campo opcional `overrideTotal`.
  - Se definido, `overrideTotal` é usado no lugar de `price * qty` no subtotal e no PDF.
  - Na UI do carrinho há um input `Valor final:` por item. O valor aceito é no formato brasileiro (ex.: `12,34` ou `12.34`).
- Edição manual de quantidade:
  - No drawer do carrinho, clique no número da quantidade para abrir um input numérico inline.
  - Pressione Enter ou clique fora para aplicar. Valor <= 0 remove o item.
- PDF (Proposta Comercial):
  - A tabela de itens no PDF foi ajustada para exibir colunas separadas com bordas verticais entre imagem, descrição, qtd e preços.
  - O PDF usa `overrideTotal` quando presente.

Como rodar localmente (sem alterar código do deploy)
Importante: os passos abaixo NÃO alteram o código de produção. São para testes locais.

1) Frontend (servir `index.html` localmente)
- Recomendado: usar Live Server no VS Code.
  - Abra `index.html` e escolha "Open with Live Server".
  - Para forçar a porta 8080: ajuste Live Server settings → Port = 8080.
- Alternativa (sem instalar extensão):
  ```powershell
  cd "c:\Users\Erick pc\Documents\frontend\CatalogoProhml"
  npx live-server --port=8080 .
  ```

2) Backend (opcional, para testar endpoints)
- O backend é um servidor Express em memória. Por padrão ele pode usar a porta definida em `Backend/servers.js`.
- Instale dependências (criará `node_modules` localmente):
  ```powershell
  cd "c:\Users\Erick pc\Documents\frontend\CatalogoProhml\Backend"
  npm init -y
  npm install express cors bcrypt jsonwebtoken uuid
  node servers.js
  ```
- Observação: não é necessário modificar `servers.js` para testes; se quiser rodar em outra porta temporariamente (PowerShell):
  ```powershell
  $env:PORT=8080; node servers.js
  ```
  Isso não altera arquivos — só a variável de ambiente da sessão atual.

Testes manuais rápidos
- Abra frontend (ex.: http://127.0.0.1:8080).
- Adicione alguns produtos ao carrinho.
- Abrir drawer do carrinho:
  - Para override: no campo "Valor final:" digite `12,00` e pressione Enter / clique fora. O total da linha e do carrinho devem atualizar.
  - Para editar quantidade: clique no número da quantidade; um input numérico aparecerá; digite a quantidade desejada e confirme.
- Gere a proposta/PDF: clique em "Imprimir / Salvar PDF". Verifique colunas e valores.

Persistência do histórico (Firestore)
- Quando o usuário estiver autenticado, o histórico de pedidos gerado ao salvar/gerar um PDF é persistido na coleção `orders` do Firestore, com o campo `userId` igual ao UID do usuário e `createdAt` contendo o timestamp do servidor.
- O modal `Histórico` exibe os pedidos paginados (10 por página) e permite visualizar/imprimir/excluir registros. Se o usuário não estiver autenticado, o histórico cai de volta para `localStorage` (chave `orderHistoryV1`).
- Para testar a persistência no Firestore:
  1. Faça login no app com uma conta aprovada (ou crie uma via formulário de registro e aprove pelo admin). O UID aparece no console do Firebase quando a conta é usada.
  2. Adicione itens ao carrinho, selecione um cliente e gere a proposta/PDF — isso cria um documento em `orders` para o usuário autenticado.
  3. Abra o modal `Histórico` para ver a lista paginada; use `Próxima`/`Anterior` para navegar.
  4. No Firebase Console, abra Firestore → Coleções → `orders` para inspecionar os documentos gerados.
  5. Se o console pedir a criação de um índice para a consulta (filtro por `userId` + ordenação por `createdAt`), siga o link sugerido pelo Firebase Console para criar o índice.


Formato de entrada aceito pelo override
- O input aceita formatos como `12,34`, `12.34`, `R$ 12,34`.
- Internamente é convertido para número com `parseCurrency()` que lida com milhares e decimais.

Notas de implementação (arquivos alterados)
- `script.js`
  - `lineTotal(item)` — usa `overrideTotal` quando presente.
  - `cart` items created with `{ product, qty, overrideTotal }`.
  - Render do carrinho: input `.ci-override` e botão `.ci-clear-override`.
  - Handlers: parseamento com `parseCurrency()`, atualização de `item.overrideTotal` e recálculo de totals.
  - Edição inline de quantidade: clique no `.ci-qty` para editar.
  - `generatePDF()` ajustado para usar `overrideTotal` e adicionar bordas verticais entre colunas.
- `style.css`
  - Estilos para `.ci-override`, `.ci-qty-input` e pequenos ajustes visuais.

Comportamento esperado e limitações
- Override é apenas client-side — se você deseja que overrides persistam no servidor/DB, é necessário estender os endpoints (ex.: enviar `overrideTotal` ao salvar pedido/proposta).
- Validação atual: a função `parseCurrency()` retorna `null` para entradas inválidas; ao perder o foco, entradas inválidas removem o override (volta ao cálculo padrão).
- Quando o backend estiver ativo e exigir autenticação, algumas operações (listar clientes/produtos) podem depender do token; porém carrinho/override/PDF são totalmente client-side e funcionam offline com produtos já carregados.

Sugestões/Próximos passos
- Persistir `overrideTotal` ao salvar propostas no backend/Firestore (para histórico).
- Adicionar máscara/formatador no input de override para feedback em tempo real (ex.: `R$ 12,34`).
- Adicionar confirmação antes de remover item ao definir quantidade para 0, para prevenir exclusões acidentais.
- Testes automatizados: pequenas suites unitárias para `parseCurrency()` e `lineTotal()`.

Se precisar, eu posso:
- Gerar um script `run-local.ps1` que inicia frontend (live-server) e backend juntos para testes locais.
- Implementar máscara de formato BRL no input de override e na edição de quantidade.
- Persistir overrides no backend/Firestore — diga qual método prefere (salvar junto ao pedido/proposta).

---
Feito por equipe de desenvolvimento — se quiser, ajusto o README com informações de deploy (Firebase hosting, regras, CI/CD) ou com instruções para Windows/Mac específicas.