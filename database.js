const mysql = require("mysql2/promise");
const { Pool: PostgresPool } = require("pg");
const { getDatabaseProvider, getMysqlConfig, getPostgresConfig } = require("./config");

const provider = getDatabaseProvider();
const isPostgres = provider === "postgres";
const pool = isPostgres
  ? new PostgresPool(getPostgresConfig())
  : mysql.createPool(getMysqlConfig());

function convertParams(sql) {
  if (!isPostgres) {
    return sql;
  }

  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}

async function query(sql, params = [], executor = pool) {
  if (isPostgres) {
    const result = await executor.query(convertParams(sql), params);
    return result.rows;
  }

  const [rows] = await executor.query(sql, params);
  return rows;
}

async function transaction(callback) {
  if (isPostgres) {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");
      const result = await callback({
        query: (sql, params = []) => query(sql, params, client)
      });
      await client.query("COMMIT");
      return result;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    const result = await callback({
      query: (sql, params = []) => query(sql, params, connection)
    });
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

function normalizeDate(value) {
  if (!value) {
    return "";
  }

  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }

  return String(value).slice(0, 10);
}

function normalizeDateTime(value) {
  if (!value) {
    return "";
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  return String(value);
}

function toNovedad(row) {
  return {
    id: row.id,
    remision: row.remision,
    fecha: normalizeDate(row.fecha),
    cliente: row.cliente,
    tipo: row.tipo,
    descripcion: row.descripcion,
    prioridad: row.prioridad,
    responsable: row.responsable,
    estado: row.estado,
    solucion: row.solucion || "",
    createdBy: row.created_by,
    createdByName: row.created_by_name,
    createdAt: normalizeDateTime(row.created_at),
    updatedAt: normalizeDateTime(row.updated_at)
  };
}

function insertIgnore(table) {
  if (isPostgres) {
    return `INSERT INTO ${table} (name) VALUES (?) ON CONFLICT (name) DO NOTHING`;
  }

  return `INSERT IGNORE INTO ${table} (name) VALUES (?)`;
}

function insertSettingIfMissingSql() {
  if (isPostgres) {
    return `INSERT INTO app_settings (setting_key, setting_value)
            VALUES (?, ?)
            ON CONFLICT (setting_key) DO NOTHING`;
  }

  return "INSERT IGNORE INTO app_settings (setting_key, setting_value) VALUES (?, ?)";
}

function upsertSettingSql() {
  if (isPostgres) {
    return `INSERT INTO app_settings (setting_key, setting_value)
            VALUES (?, ?)
            ON CONFLICT (setting_key)
            DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = CURRENT_TIMESTAMP`;
  }

  return `INSERT INTO app_settings (setting_key, setting_value)
          VALUES (?, ?)
          ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`;
}

async function getBootstrap(userId) {
  const [users, clients, responsables] = await Promise.all([
    query("SELECT id, name FROM users WHERE id = ? LIMIT 1", [userId]),
    query("SELECT name FROM clients ORDER BY name"),
    query("SELECT name FROM responsables ORDER BY name")
  ]);
  const currentUser = users[0];

  let novedades = [];

  if (currentUser) {
    const rows = await query(
      `SELECT n.id, n.remision, n.fecha, n.cliente, n.tipo, n.descripcion, n.prioridad,
              n.responsable, n.estado, n.solucion, n.created_by, u.name AS created_by_name,
              n.created_at, n.updated_at
         FROM novedades n
         LEFT JOIN users u ON u.id = n.created_by
        WHERE n.created_by = ? OR n.responsable = ?
        ORDER BY n.created_at DESC`,
      [currentUser.id, currentUser.name]
    );
    novedades = rows.map(toNovedad);
  }

  return {
    clients: clients.map(client => client.name),
    responsables: responsables.map(responsable => responsable.name),
    novedades,
    activities: []
  };
}

async function findUserByCredentials(email, password) {
  const rows = await query(
    `SELECT id, name, email, role
       FROM users
      WHERE email = ? AND password = ?
      LIMIT 1`,
    [email, password]
  );

  return rows[0] || null;
}

async function getAdminDashboard() {
  const [clients, responsables, novedades] = await Promise.all([
    query("SELECT name FROM clients ORDER BY name"),
    query("SELECT name FROM responsables ORDER BY name"),
    query(
      `SELECT n.id, n.remision, n.fecha, n.cliente, n.tipo, n.descripcion, n.prioridad,
              n.responsable, n.estado, n.solucion, n.created_by, u.name AS created_by_name,
              n.created_at, n.updated_at
         FROM novedades n
         LEFT JOIN users u ON u.id = n.created_by
        ORDER BY n.created_at DESC`
    )
  ]);

  return {
    clients: clients.map(client => client.name),
    responsables: responsables.map(responsable => responsable.name),
    novedades: novedades.map(toNovedad)
  };
}

async function getUsers() {
  return query(
    `SELECT id, name, email, password, role, created_at
       FROM users
      ORDER BY created_at DESC, name`
  );
}

async function getAdminEmails() {
  const rows = await query(
    `SELECT email
       FROM users
      WHERE role = 'Administrador'
        AND email <> ''
      ORDER BY created_at DESC, name`
  );

  return rows.map(row => row.email);
}

async function createUser(user) {
  await query(
    `INSERT INTO users (id, name, email, password, role)
     VALUES (?, ?, ?, ?, ?)`,
    [user.id, user.name, user.email, user.password, user.role]
  );

  return getUsers();
}

async function updateUser(id, user) {
  await query(
    `UPDATE users
        SET name = ?,
            email = ?,
            password = ?,
            role = ?
      WHERE id = ?`,
    [user.name, user.email, user.password, user.role, id]
  );

  return getUsers();
}

async function deleteUser(id) {
  const users = await query("SELECT id, name, role FROM users WHERE id = ? LIMIT 1", [id]);
  const user = users[0];

  if (!user) {
    throw new Error("Usuario no encontrado.");
  }

  const references = await query("SELECT COUNT(*) AS total FROM novedades WHERE created_by = ?", [id]);

  if (Number(references[0].total) > 0) {
    throw new Error("No se puede eliminar este usuario porque tiene novedades creadas. El historial debe conservar quien registro cada novedad.");
  }

  if (user.role === "Administrador") {
    const admins = await query("SELECT COUNT(*) AS total FROM users WHERE role = 'Administrador' AND id <> ?", [id]);

    if (Number(admins[0].total) === 0) {
      throw new Error("No se puede eliminar el ultimo usuario administrador.");
    }
  }

  await query("DELETE FROM users WHERE id = ?", [id]);
  return getUsers();
}

async function getSettings() {
  const defaults = {
    system_name: "SGO",
    portal_title: "Portal de Colaboradores",
    admin_title: "Suite de Gestion Operativa",
    support_email: "soporte@sgo.local",
    default_user_role: "Trabajador"
  };

  await Promise.all(Object.entries(defaults).map(([key, value]) => {
    return query(insertSettingIfMissingSql(), [key, value]);
  }));

  const rows = await query("SELECT setting_key, setting_value FROM app_settings ORDER BY setting_key");

  return rows.reduce((settings, row) => {
    settings[row.setting_key] = row.setting_value;
    return settings;
  }, {});
}

async function updateSettings(settings) {
  const allowed = ["system_name", "portal_title", "admin_title", "support_email", "default_user_role"];

  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(settings, key)) {
      await query(upsertSettingSql(), [key, String(settings[key] || "")]);
    }
  }

  return getSettings();
}

async function createNovedad(novedad) {
  await transaction(async connection => {
    await connection.query(insertIgnore("clients"), [novedad.cliente]);
    await connection.query(insertIgnore("responsables"), [novedad.responsable]);
    await connection.query(
      `INSERT INTO novedades
        (id, remision, fecha, cliente, tipo, descripcion, prioridad, responsable, estado, created_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
        novedad.createdBy,
        new Date()
      ]
    );
    await connection.query(
      "INSERT INTO activities (id, type, message, created_at) VALUES (?, ?, ?, ?)",
      [
        novedad.activityId,
        "danger",
        `${novedad.responsable} creo una novedad en ${novedad.tipo}.`,
        new Date()
      ]
    );
  });

  const [clients, responsables, creatorRows] = await Promise.all([
    query("SELECT name FROM clients ORDER BY name"),
    query("SELECT name FROM responsables ORDER BY name"),
    query("SELECT name FROM users WHERE id = ? LIMIT 1", [novedad.createdBy])
  ]);
  const creator = creatorRows[0];

  return {
    novedad: {
      id: novedad.id,
      remision: novedad.remision,
      fecha: novedad.fecha,
      cliente: novedad.cliente,
      tipo: novedad.tipo,
      descripcion: novedad.descripcion,
      prioridad: novedad.prioridad,
      responsable: novedad.responsable,
      estado: novedad.estado,
      solucion: "",
      createdBy: novedad.createdBy,
      createdByName: creator ? creator.name : "",
      createdAt: new Date().toISOString()
    },
    clients: clients.map(client => client.name),
    responsables: responsables.map(responsable => responsable.name),
    activities: []
  };
}

async function updateNovedad(id, payload) {
  const rows = await transaction(async connection => {
    await connection.query(insertIgnore("clients"), [payload.cliente]);
    await connection.query(insertIgnore("responsables"), [payload.responsable]);
    await connection.query(
      `UPDATE novedades
          SET remision = ?,
              fecha = ?,
              cliente = ?,
              tipo = ?,
              descripcion = ?,
              prioridad = ?,
              responsable = ?,
              estado = ?,
              solucion = ?
        WHERE id = ?`,
      [
        payload.remision,
        payload.fecha,
        payload.cliente,
        payload.tipo,
        payload.descripcion,
        payload.prioridad,
        payload.responsable,
        payload.estado,
        payload.solucion || "",
        id
      ]
    );

    return connection.query(
      `SELECT n.id, n.remision, n.fecha, n.cliente, n.tipo, n.descripcion, n.prioridad,
              n.responsable, n.estado, n.solucion, n.created_by, u.name AS created_by_name,
              n.created_at, n.updated_at
         FROM novedades n
         LEFT JOIN users u ON u.id = n.created_by
        WHERE n.id = ?
        LIMIT 1`,
      [id]
    );
  });

  if (!rows[0]) {
    throw new Error("Novedad no encontrada.");
  }

  const [clients, responsables] = await Promise.all([
    query("SELECT name FROM clients ORDER BY name"),
    query("SELECT name FROM responsables ORDER BY name")
  ]);

  return {
    novedad: toNovedad(rows[0]),
    clients: clients.map(client => client.name),
    responsables: responsables.map(responsable => responsable.name)
  };
}

async function deleteNovedad(id) {
  const rows = await query("SELECT id FROM novedades WHERE id = ? LIMIT 1", [id]);

  if (!rows[0]) {
    throw new Error("Novedad no encontrada.");
  }

  await query("DELETE FROM novedades WHERE id = ?", [id]);
  return getAdminDashboard();
}

module.exports = {
  getBootstrap,
  getAdminDashboard,
  getUsers,
  getAdminEmails,
  createUser,
  updateUser,
  deleteUser,
  getSettings,
  updateSettings,
  findUserByCredentials,
  createNovedad,
  updateNovedad,
  deleteNovedad
};
