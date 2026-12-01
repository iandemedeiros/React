import 'dotenv/config';
import pg from 'pg';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL precisa ser definida para executar o seed.');
}

const client = new pg.Client({ connectionString: databaseUrl });
try {
  await client.connect();
  await client.query(`
    INSERT INTO "Category" ("name", "slug", "updatedAt")
    VALUES ($1, $2, CURRENT_TIMESTAMP),
           ($3, $4, CURRENT_TIMESTAMP),
           ($5, $6, CURRENT_TIMESTAMP)
    ON CONFLICT ("slug") DO NOTHING
  `, [
    'Desenvolvimento Frontend', 'frontend',
    'Desenvolvimento Backend', 'backend',
    'Banco de Dados', 'banco-de-dados',
  ]);
} finally {
  await client.end();
}
