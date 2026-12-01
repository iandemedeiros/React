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
npx prisma generate
npx prisma db seed
npm run start:dev
```

Se já tiver um `.env`, preserve o arquivo e confira o valor de `DATABASE_URL`. O comando `migrate deploy` aplica as migrations pendentes na ordem. A segunda migration adiciona cursos e aulas e preserva as categorias existentes. Use `npx prisma migrate dev --name nome_da_alteracao` quando modificar o schema durante o desenvolvimento.

Em outro terminal, consulte a API:

```powershell
curl.exe -i http://127.0.0.1:3000/health
curl.exe -i http://127.0.0.1:3000/categories
curl.exe -i http://127.0.0.1:3000/courses
curl.exe -i http://127.0.0.1:3000/courses/abc
```

| Rota | Resposta |
| --- | --- |
| `GET /` | Texto `Hello World!` |
| `GET /health` | HTTP 200 com o status da aplicação, o estado da conexão e o horário da consulta. Se o servidor estiver atendendo e a consulta falhar, o NestJS retorna HTTP 500. |
| `GET /categories` | Lista com `id`, `name` e `slug`, ordenada por ID. Com a tabela vazia, retorna `[]`. |
| `GET /courses` | Todos os cursos por título, com a categoria e as aulas ordenadas por posição. |
| `GET /courses/:id` | Um curso com as mesmas relações. Um ID inválido recebe HTTP 400. Um curso inexistente recebe HTTP 404. Use um ID retornado pela listagem para testar. |

Dentro de `backend/`, `npm test` roda os testes unitários, `npm run build` compila a API e `npx prisma studio` permite explorar as três tabelas. Para rodar o catálogo React, execute `npm ci` e `npm run dev` na raiz.

## Guia para o code review

1. **Frontend.** `src/main.jsx` monta o React. `App.jsx` lê o catálogo em `src/data/courses.jsx`, filtra por título e guarda o curso selecionado e os favoritos em memória. `Header` navega pelas categorias, `CourseSection` organiza os cards, `CourseCard` permite selecionar ou favoritar um curso e `VideoPlayer` incorpora o vídeo pelo ID do YouTube. O React ainda usa o catálogo local.
2. **Inicialização da API.** `main.ts` sobe a API na porta 3000 por padrão. `AppModule` registra os módulos e carrega o `.env` com o `ConfigModule`. O `PrismaService` usa `PrismaPg` para acessar o PostgreSQL e libera os recursos no desligamento. O volume do Compose mantém os registros entre reinicializações do contêiner.
3. **Modelo relacional.** Cada categoria tem vários cursos e cada curso tem várias aulas. Os IDs identificam registros. As chaves estrangeiras `Course.categoryId` e `Lesson.courseId` garantem que seus registros pai existam. `Restrict` bloqueia a exclusão de uma categoria com cursos. `Cascade` apaga as aulas ao excluir seu curso. A chave única `(courseId, position)` permite repetir uma posição em cursos diferentes.
4. **Migration e seed.** As migrations versionam a estrutura. O seed usa `upsert` pelo slug da categoria e do curso, e por curso e posição nas aulas. A transação aplica todos os cadastros juntos. Reexecutar o seed atualiza os exemplos correspondentes e preserva os IDs.
5. **Da rota ao banco.** O controller recebe a requisição e chama o service. `CoursesService` usa `include` para buscar a categoria e as aulas na mesma operação do Prisma. O service define a ordenação, o `ParseIntPipe` valida o parâmetro da URL e a exceção `NotFoundException` representa um curso ausente. O campo `published` já existe, e esta rota didática lista todos os cursos.
6. **Verificação.** O health check executa `SELECT 1` a cada chamada. Os testes com mocks verificam o controller de saúde e as chamadas e erros do serviço de cursos. A validação com o banco real cobre as rotas HTTP e as restrições das tabelas.

Os imports relativos usam `.js` porque a API executa JavaScript compilado em ESM. O TypeScript resolve os arquivos `.ts` correspondentes durante o build. Os scripts de desenvolvimento, build e teste geram o Prisma Client automaticamente a partir do schema.
