# Raízes do Nordeste — Back-end

API REST para pedidos multicanal, estoque por unidade, pagamento mock, fidelidade, promoções, autenticação JWT e auditoria.

Repositório: https://github.com/herickdearaujo/api-raizes-do-nordeste-projeto

## Requisitos

- Node.js
- Docker
- npm

## Executar

```bash
cp .env.example .env
npm install
docker compose up -d
npx prisma generate
npx prisma migrate deploy
npm run seed
npm start
```

API:

```txt
http://localhost:3000/api/v1
```

Swagger:

```txt
http://localhost:3000/api-docs
```

## Testes

Coleção Postman:

```txt
postman/Raizes_do_Nordeste_API.postman_collection.json
```

Evidências:

```txt
docs/evidencias/resumo-testes.txt
docs/evidencias/newman-report.json
docs/evidencias/api-test-run.log
```

## Estrutura

```txt
src/api              rotas, controllers, middlewares, validators e Swagger
src/application      casos de uso
src/domain           enums e regras de domínio
src/infrastructure   Prisma, auditoria e pagamento mock
prisma               schema, migrations e seed
docs                 diagramas e evidências
postman              coleção de testes
```

## Fluxo principal

Pedido → Pagamento mock → Atualização de status.
