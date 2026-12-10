# Especificação de Segurança do Firestore (`Bate Papo Sem Filtro`)

## 1. Invariantes de Dados

1. **Escrita de Artigos Exclusiva da Autora**: Somente a proprietária do blog (`silenealessandra@hotmail.com`, com `email_verified == true`) pode criar ou excluir artigos em `/articles/{articleId}`. Leitores podem apenas ler artigos (`get`, `list`).
2. **Comentários e Reações Abertos ao Público Sem Login**: Visitantes podem ler e publicar comentários (`/comments/{commentId}`) e reagir (`/reactions/{articleId}`) sem necessidade de login, com validação estrita de esquema, tamanho e integridade temporal. A autora autenticada pode moderar (excluir) comentários se necessário.
3. **Ausência de PII**: Nenhum dado pessoal sensível (e-mail, telefone) é gravado em coleções públicas.
4. **Integridade Temporal**: Todos os campos `createdAt` e `updatedAt` exigem `request.time`.

## 2. Payloads de Teste ("Dirty Dozen")

1. **Criação de artigo por visitante anônimo** em `/articles/{articleId}` -> `PERMISSION_DENIED`
2. **Criação de artigo por outro usuário autenticado (e-mail diferente)** -> `PERMISSION_DENIED`
3. **Spoofing de e-mail sem `email_verified == true`** -> `PERMISSION_DENIED`
4. **ID malicioso (>128 chars ou caracteres inválidos)** em `/articles/{articleId}` -> `PERMISSION_DENIED`
5. **Campo fantasma (`isAdmin: true`)** em `articles` -> `PERMISSION_DENIED`
6. **Categoria fora da proposta (`category: "Cripto"`)** em `articles` -> `PERMISSION_DENIED`
7. **Corpo de artigo acima do limite (`body` > 6000 chars)** -> `PERMISSION_DENIED`
8. **Tentativa de visitante apagar artigo da autora (`delete` em `articles`)** -> `PERMISSION_DENIED`
9. **Comentário com `articleId` inválido (`../admin`)** -> `PERMISSION_DENIED`
10. **Tentativa de alterar comentário existente (`update` em `comments`)** -> `PERMISSION_DENIED`
11. **Reação com salto abusivo (`loved: 999999`)** -> `PERMISSION_DENIED`
12. **Leitura ou escrita em caminho arbitrário (`/users/123`)** -> `PERMISSION_DENIED`
