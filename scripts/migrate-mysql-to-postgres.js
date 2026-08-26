const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const { Pool } = require("pg");
const { getMysqlConfig, loadEnvFile } = require("../config");

const root = path.join(__dirname, "..");
const schemaPath = path.join(root, "database", "supabase_schema.sql");

loadEnvFile();

function getPostgresTargetConfig() {
  const connectionString = process.env.SUPABASE_DB_URL || process.env.POSTGRES_TARGET_URL || process.env.DATABASE_URL;

  if (!connectionString || !/^postgres(ql)?:\/\//i.test(connectionString)) {
    throw new Error("Configura SUPABASE_DB_URL con la conexion Postgres de Supabase.");
  }

  return {
    connectionString,
    ssl: { rejectUnauthorized: false }
  };
}

async function upsertUsers(pgClient, users) {
  for (const user of users) {
    await pgClient.query(
      `INSERT INTO users (id, name, email, password, role, created_at)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO UPDATE
         SET name = EXCLUDED.name,
             email = EXCLUDED.email,
             password = EXCLUDED.password,
             role = EXCLUDED.role`,
      [user.id, user.name, user.email, user.password, user.role, user.created_at]
    );
  }
}

async function upsertNames(pgClient, table, rows) {
  for (const row of rows) {
    await pgClient.query(
      `INSERT INTO ${table} (name, created_at)
       VALUES ($1, $2)
       ON CONFLICT (name) DO NOTHING`,
      [row.name, row.created_at]
    );
  }
}

async function upsertNovedades(pgClient, novedades) {
  for (const novedad of novedades) {
    await pgClient.query(
      `INSERT INTO novedades
        (id, remision, fecha, cliente, tipo, descripcion, prioridad, responsable, estado, solucion, created_by, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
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
             created_by = EXCLUDED.created_by,
             updated_at = EXCLUDED.updated_at`,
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
        novedad.created_by,
        novedad.created_at,
        novedad.updated_at
      ]
    );
  }
}

async function upsertActivities(pgClient, activities) {
  for (const activity of activities) {
    await pgClient.query(
      `INSERT INTO activities (id, type, message, created_at)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (id) DO UPDATE
         SET type = EXCLUDED.type,
             message = EXCLUDED.message`,
      [activity.id, activity.type, activity.message, activity.created_at]
    );
  }
}

async function upsertSettings(pgClient, settings) {
  for (const setting of settings) {
    await pgClient.query(
      `INSERT INTO app_settings (setting_key, setting_value, updated_at)
       VALUES ($1, $2, $3)
       ON CONFLICT (setting_key) DO UPDATE
         SET setting_value = EXCLUDED.setting_value,
             updated_at = EXCLUDED.updated_at`,
      [setting.setting_key, setting.setting_value, setting.updated_at]
    );
  }
}

async function main() {
  const mysqlConnection = await mysql.createConnection(getMysqlConfig());
  const pgPool = new Pool(getPostgresTargetConfig());
  const pgClient = await pgPool.connect();
  const schema = fs.readFileSync(schemaPath, "utf8");

  try {
    const [users] = await mysqlConnection.query("SELECT * FROM users ORDER BY created_at");
    const [clients] = await mysqlConnection.query("SELECT * FROM clients ORDER BY id");
    const [responsables] = await mysqlConnection.query("SELECT * FROM responsables ORDER BY id");
    const [novedades] = await mysqlConnection.query("SELECT * FROM novedades ORDER BY created_at");
    const [activities] = await mysqlConnection.query("SELECT * FROM activities ORDER BY created_at");
    const [settings] = await mysqlConnection.query("SELECT * FROM app_settings ORDER BY setting_key");

    await pgClient.query("BEGIN");
    await pgClient.query(schema);
    await upsertUsers(pgClient, users);
    await upsertNames(pgClient, "clients", clients);
    await upsertNames(pgClient, "responsables", responsables);
    await upsertNovedades(pgClient, novedades);
    await upsertActivities(pgClient, activities);
    await upsertSettings(pgClient, settings);
    await pgClient.query("COMMIT");

    console.log(`Migracion completa: ${users.length} usuarios, ${novedades.length} novedades.`);
  } catch (error) {
    await pgClient.query("ROLLBACK");
    throw error;
  } finally {
    await mysqlConnection.end();
    pgClient.release();
    await pgPool.end();
  }
}

main().catch(error => {
  console.error(error.message);
  process.exit(1);
});
