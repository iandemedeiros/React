# DevFlix

O catálogo React roda com Vite na raiz do projeto. A API NestJS fica em `backend/`. O PostgreSQL 17 roda via Docker Compose.

## Rodar a API

Use Node.js 24.15 ou superior na linha 24 e inicie o Docker. Na raiz do projeto, execute no PowerShell:

```powershell
docker compose up -d --wait
cd backend
Copy-Item .env.example .env
npm ci
npx prisma migrate deploy
npx prisma db seed
npm run start:dev
```

Se já tiver um `.env`, preserve o arquivo e confira o valor de `DATABASE_URL`. O comando `migrate deploy` aplica a migration inicial que acompanha o projeto. Use `npx prisma migrate dev --name nome_da_alteracao` quando modificar o schema durante o desenvolvimento.

Em outro terminal, consulte a API:

```powershell
curl.exe -i http://127.0.0.1:3000/health
curl.exe -i http://127.0.0.1:3000/categories
```

| Rota | Resposta |
| --- | --- |
| `GET /` | Texto `Hello World!` |
| `GET /health` | HTTP 200 com o status da aplicação, o estado da conexão e o horário da consulta. Se o servidor estiver atendendo e a consulta falhar, o NestJS retorna HTTP 500. |
| `GET /categories` | Lista com `id`, `name` e `slug`, ordenada por ID. Com a tabela vazia, retorna `[]`. |

Dentro de `backend/`, `npm test` roda o teste unitário, `npm run build` compila a API e `npx prisma studio` permite conferir as categorias no banco. Para rodar o catálogo React, execute `npm ci` e `npm run dev` na raiz. O catálogo usa os cursos definidos em `src/data/courses.jsx`.

## Guia para o code review

1. **Inicialização.** `main.ts` sobe a API na porta 3000 por padrão. `AppModule` registra os módulos e carrega o `.env` com o `ConfigModule`.
2. **Da rota ao banco.** O controller mapeia a rota HTTP e chama o service. O service recebe o `PrismaService` por injeção de dependência. O Prisma usa o adapter `PrismaPg` para enviar a consulta ao PostgreSQL.
3. **Modelo e dados.** O schema define `Category` e a restrição de unicidade em `slug`. A migration cria a tabela e o índice único. O seed cadastra as três categorias do exercício em uma única operação e usa o índice para ignorar slugs já cadastrados.
4. **Ciclo de vida.** O `PrismaService` inicializa o cliente quando o módulo sobe e libera os recursos durante o desligamento controlado. O volume do Compose preserva os registros entre reinicializações do contêiner.
5. **Verificação.** O `HealthService` executa `SELECT 1` no PostgreSQL a cada chamada. O teste unitário usa um mock do serviço para verificar a delegação e o retorno do controller. A chamada HTTP com o PostgreSQL rodando verifica o caminho completo.

Os imports relativos usam `.js` porque a API executa JavaScript compilado em ESM. O TypeScript resolve os arquivos `.ts` correspondentes durante o build. Os scripts de desenvolvimento, build e teste geram o Prisma Client automaticamente a partir do schema.
