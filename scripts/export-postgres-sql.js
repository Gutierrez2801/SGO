const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

function getArg(name, fallback) {
  const prefix = `--${name}=`;
  const arg = process.argv.find(item => item.startsWith(prefix));
  return arg ? arg.slice(prefix.length) : fallback;
}

function sql(value) {
  if (value === null || value === undefined) {
    return "NULL";
  }

  if (value instanceof Date) {
    return `'${value.toISOString().replace("T", " ").replace("Z", "+00")}'`;
  }

  return `'${String(value).replaceAll("'", "''")}'`;
}

function rowValues(row, columns) {
  return columns.map(column => sql(row[column])).join(", ");
}

function upsert(table, columns, conflict, updateColumns, rows) {
  if (rows.length === 0) {
    return "";
  }

  const values = rows.map(row => `(${rowValues(row, columns)})`).join(",\n");
  const updates = updateColumns.map(column => `${column} = EXCLUDED.${column}`).join(",\n    ");

  return `INSERT INTO ${table} (${columns.join(", ")})\nVALUES\n${values}\nON CONFLICT (${conflict}) DO UPDATE SET\n    ${updates};\n\n`;
}

async function main() {
  const output = getArg(
    "output",
    path.join(__dirname, "..", "database", "supabase_import_current_data.sql")
  );
  const connection = await mysql.createConnection({
    host: getArg("source-host", process.env.SOURCE_MYSQL_HOST || "localhost"),
    port: Number(getArg("source-port", process.env.SOURCE_MYSQL_PORT || 3306)),
    user: getArg("source-user", process.env.SOURCE_MYSQL_USER || "root"),
    password: getArg("source-password", process.env.SOURCE_MYSQL_PASSWORD || ""),
    database: getArg("source-database", process.env.SOURCE_MYSQL_DATABASE || "sgo_suite"),
    dateStrings: true
  });

  const [users] = await connection.query("SELECT * FROM users ORDER BY created_at");
  const [clients] = await connection.query("SELECT name, created_at FROM clients ORDER BY id");
  const [responsables] = await connection.query("SELECT name, created_at FROM responsables ORDER BY id");
  const [novedades] = await connection.query("SELECT * FROM novedades ORDER BY created_at");
  const [activities] = await connection.query("SELECT * FROM activities ORDER BY created_at");
  const [settings] = await connection.query("SELECT * FROM app_settings ORDER BY setting_key");
  await connection.end();

  const chunks = [
    "-- Datos actuales de SGO para importar en Supabase SQL Editor.",
    "-- Ejecuta primero database/supabase_schema.sql si estas tablas aun no existen.",
    "BEGIN;\n",
    upsert(
      "users",
      ["id", "name", "email", "password", "role", "created_at"],
      "id",
      ["name", "email", "password", "role"],
      users
    ),
    upsert(
      "clients",
      ["name", "created_at"],
      "name",
      ["name"],
      clients
    ),
    upsert(
      "responsables",
      ["name", "created_at"],
      "name",
      ["name"],
      responsables
    ),
    upsert(
      "novedades",
      [
        "id",
        "remision",
        "fecha",
        "cliente",
        "tipo",
        "descripcion",
        "prioridad",
        "responsable",
        "estado",
        "solucion",
        "created_by",
        "created_at",
        "updated_at"
      ],
      "id",
      [
        "remision",
        "fecha",
        "cliente",
        "tipo",
        "descripcion",
        "prioridad",
        "responsable",
        "estado",
        "solucion",
        "created_by",
        "updated_at"
      ],
      novedades
    ),
    upsert(
      "activities",
      ["id", "type", "message", "created_at"],
      "id",
      ["type", "message"],
      activities
    ),
    upsert(
      "app_settings",
      ["setting_key", "setting_value", "updated_at"],
      "setting_key",
      ["setting_value", "updated_at"],
      settings
    ),
    "COMMIT;\n"
  ];

  fs.writeFileSync(output, chunks.join("\n"), "utf8");
  console.log(`Archivo Supabase generado: ${output}`);
  console.log(`Registros: ${users.length} usuarios, ${novedades.length} novedades.`);
}

main().catch(error => {
  console.error(error.message);
  process.exit(1);
});
