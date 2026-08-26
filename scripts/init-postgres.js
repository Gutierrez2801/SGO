const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");
const { loadEnvFile, getPostgresConfig } = require("../config");

const root = path.join(__dirname, "..");
const schemaPath = path.join(root, "database", "supabase_schema.sql");
const jsonPath = path.join(root, "data", "db.json");

loadEnvFile();

function getCreatedAt(value) {
  return value ? new Date(value) : new Date();
}

async function main() {
  const schema = fs.readFileSync(schemaPath, "utf8");
  const seed = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  const pool = new Pool(getPostgresConfig());
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await client.query(schema);

    for (const user of seed.users) {
      await client.query(
        `INSERT INTO users (id, name, email, password, role)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO UPDATE
           SET name = EXCLUDED.name,
               email = EXCLUDED.email,
               password = EXCLUDED.password,
               role = EXCLUDED.role`,
        [user.id, user.name, user.email, user.password, user.role]
      );
    }

    for (const clientName of seed.clients) {
      await client.query(
        "INSERT INTO clients (name) VALUES ($1) ON CONFLICT (name) DO NOTHING",
        [clientName]
      );
    }

    for (const responsable of seed.responsables) {
      await client.query(
        "INSERT INTO responsables (name) VALUES ($1) ON CONFLICT (name) DO NOTHING",
        [responsable]
      );
    }

    for (const novedad of seed.novedades) {
      await client.query(
        `INSERT INTO novedades
          (id, remision, fecha, cliente, tipo, descripcion, prioridad, responsable, estado, solucion, created_by, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
         ON CONFLICT (id) DO UPDATE
           SET remision = EXCLUDED.remision,
               fecha = EXCLUDED.fecha,
               cliente = EXCLUDED.cliente,
               tipo = EXCLUDED.tipo,
               descripcion = EXCLUDED.descripcion,
               prioridad = EXCLUDED.prioridad,
               responsable = EXCLUDED.responsable,
               estado = EXCLUDED.estado,
               solucion = EXCLUDED.solucion,
               created_by = EXCLUDED.created_by`,
        [
          novedad.id,
          novedad.remision,
          novedad.fecha,
          novedad.cliente,
          novedad.tipo,
          novedad.descripcion,
          novedad.prioridad,
          novedad.responsable,
          novedad.estado,
          novedad.solucion || "",
          novedad.createdBy || "usr-2",
          getCreatedAt(novedad.createdAt)
        ]
      );
    }

    for (const activity of seed.activities) {
      await client.query(
        `INSERT INTO activities (id, type, message, created_at)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (id) DO UPDATE
           SET type = EXCLUDED.type,
               message = EXCLUDED.message`,
        [activity.id, activity.type, activity.message, getCreatedAt(activity.createdAt)]
      );
    }

    await client.query("COMMIT");
    console.log("Base de datos Supabase/Postgres lista.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch(error => {
  console.error(error.message);
  process.exit(1);
});
