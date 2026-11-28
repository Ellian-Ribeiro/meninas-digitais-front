import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

function loadEnvFile(filename) {
  const filePath = path.join(rootDir, filename);
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf-8").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("ERRO: Variável DATABASE_URL não encontrada no arquivo .env.local.");
  console.error("Copie o arquivo .env.example para .env.local e configure a URL do PostgreSQL.");
  process.exit(1);
}

const schemaSql = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf-8");
const seedSql = fs.readFileSync(path.join(__dirname, "seed.sql"), "utf-8");

const client = new pg.Client({
  connectionString: databaseUrl,
  ssl: databaseUrl.includes("localhost") || databaseUrl.includes("127.0.0.1")
    ? false
    : { rejectUnauthorized: false },
});

try {
  console.log("Conectando ao PostgreSQL...");
  await client.connect();
  console.log("Executando database/schema.sql (criação das tabelas)...");
  await client.query(schemaSql);
  console.log("Executando database/seed.sql (dados iniciais)...");
  await client.query(seedSql);
  console.log("Banco de dados inicializado com sucesso!");
} catch (error) {
  console.error("Falha ao inicializar o banco de dados:", error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
