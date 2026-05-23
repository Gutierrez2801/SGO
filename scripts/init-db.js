const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const { getMysqlConfig, loadEnvFile } = require("../config");

const root = path.join(__dirname, "..");
const schemaPath = path.join(root, "database", "schema.sql");
const jsonPath = path.join(root, "data", "db.json");

loadEnvFile();
const config = getMysqlConfig({ includeDatabase: false, multipleStatements: true });
const database = process.env.MYSQL_DATABASE || "sgo_suite";

async function main() {
  const schema = fs.readFileSync(schemaPath, "utf8").replaceAll("sgo_suite", database);
  const seed = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  const connection = await mysql.createConnection(config);

  await connection.query(schema);
  await connection.query(`USE \`${database}\``);

  for (const user of seed.users) {
    await connection.query(
      `INSERT INTO users (id, name, email, password, role)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         name = VALUES(name),
         email = VALUES(email),
         password = VALUES(password),
         role = VALUES(role)`,
      [user.id, user.name, user.email, user.password, user.role]
    );
  }

  for (const client of seed.clients) {
    await connection.query("INSERT IGNORE INTO clients (name) VALUES (?)", [client]);
  }

  for (const responsable of seed.responsables) {
    await connection.query("INSERT IGNORE INTO responsables (name) VALUES (?)", [responsable]);
  }

  for (const novedad of seed.novedades) {
    await connection.query(
      `INSERT INTO novedades
        (id, remision, fecha, cliente, tipo, descripcion, prioridad, responsable, estado, created_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         remision = VALUES(remision),
         fecha = VALUES(fecha),
         cliente = VALUES(cliente),
         tipo = VALUES(tipo),
         descripcion = VALUES(descripcion),
         prioridad = VALUES(prioridad),
         responsable = VALUES(responsable),
         estado = VALUES(estado),
         created_by = VALUES(created_by)`,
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
        novedad.createdBy || "usr-2",
        new Date(novedad.createdAt)
      ]
    );
  }

  for (const activity of seed.activities) {
    await connection.query(
      `INSERT INTO activities (id, type, message, created_at)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         type = VALUES(type),
         message = VALUES(message)`,
      [activity.id, activity.type, activity.message, new Date(activity.createdAt)]
    );
  }

  await connection.end();
  console.log(`Base de datos MySQL lista: ${database}`);
}

main().catch(error => {
  console.error(error.message);
  process.exit(1);
});
