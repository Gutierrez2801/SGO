const mysql = require("mysql2/promise");
const { getMysqlConfig } = require("./config");

const pool = mysql.createPool(getMysqlConfig());

function toNovedad(row) {
  return {
    id: row.id,
    remision: row.remision,
    fecha: row.fecha,
    cliente: row.cliente,
    tipo: row.tipo,
    descripcion: row.descripcion,
    prioridad: row.prioridad,
    responsable: row.responsable,
    estado: row.estado,
    solucion: row.solucion || "",
    createdBy: row.created_by,
    createdByName: row.created_by_name,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

async function getBootstrap(userId) {
  const [userResult, clientsResult, responsablesResult] = await Promise.all([
    pool.query("SELECT id, name FROM users WHERE id = ? LIMIT 1", [userId]),
    pool.query("SELECT name FROM clients ORDER BY name"),
    pool.query("SELECT name FROM responsables ORDER BY name")
  ]);
  const [users] = userResult;
  const [clients] = clientsResult;
  const [responsables] = responsablesResult;
  const currentUser = users[0];

  let novedades = [];

  if (currentUser) {
    const [rows] = await pool.query(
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
  const [rows] = await pool.query(
    `SELECT id, name, email, role
       FROM users
      WHERE email = ? AND password = ?
      LIMIT 1`,
    [email, password]
  );

  return rows[0] || null;
}

async function getAdminDashboard() {
  const [clientsResult, responsablesResult, novedadesResult] = await Promise.all([
    pool.query("SELECT name FROM clients ORDER BY name"),
    pool.query("SELECT name FROM responsables ORDER BY name"),
    pool.query(
      `SELECT n.id, n.remision, n.fecha, n.cliente, n.tipo, n.descripcion, n.prioridad,
              n.responsable, n.estado, n.solucion, n.created_by, u.name AS created_by_name,
              n.created_at, n.updated_at
         FROM novedades n
         LEFT JOIN users u ON u.id = n.created_by
        ORDER BY n.created_at DESC`
    )
  ]);

  const [clients] = clientsResult;
  const [responsables] = responsablesResult;
  const [novedades] = novedadesResult;

  return {
    clients: clients.map(client => client.name),
    responsables: responsables.map(responsable => responsable.name),
    novedades: novedades.map(toNovedad)
  };
}

async function getUsers() {
  const [rows] = await pool.query(
    `SELECT id, name, email, password, role, created_at
       FROM users
      ORDER BY created_at DESC, name`
  );

  return rows;
}

async function getAdminEmails() {
  const [rows] = await pool.query(
    `SELECT email
       FROM users
      WHERE role = 'Administrador'
        AND email <> ''
      ORDER BY created_at DESC, name`
  );

  return rows.map(row => row.email);
}

async function createUser(user) {
  await pool.query(
    `INSERT INTO users (id, name, email, password, role)
     VALUES (?, ?, ?, ?, ?)`,
    [user.id, user.name, user.email, user.password, user.role]
  );

  return getUsers();
}

async function updateUser(id, user) {
  await pool.query(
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

async function getSettings() {
  const defaults = {
    system_name: "SGO",
    portal_title: "Portal de Colaboradores",
    admin_title: "Suite de Gestion Operativa",
    support_email: "soporte@sgo.local",
    default_user_role: "Trabajador"
  };

  await Promise.all(Object.entries(defaults).map(([key, value]) => {
    return pool.query(
      "INSERT IGNORE INTO app_settings (setting_key, setting_value) VALUES (?, ?)",
      [key, value]
    );
  }));

  const [rows] = await pool.query("SELECT setting_key, setting_value FROM app_settings ORDER BY setting_key");

  return rows.reduce((settings, row) => {
    settings[row.setting_key] = row.setting_value;
    return settings;
  }, {});
}

async function updateSettings(settings) {
  const allowed = ["system_name", "portal_title", "admin_title", "support_email", "default_user_role"];

  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(settings, key)) {
      await pool.query(
        `INSERT INTO app_settings (setting_key, setting_value)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [key, String(settings[key] || "")]
      );
    }
  }

  return getSettings();
}

async function createNovedad(novedad) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    await connection.query("INSERT IGNORE INTO clients (name) VALUES (?)", [novedad.cliente]);
    await connection.query("INSERT IGNORE INTO responsables (name) VALUES (?)", [novedad.responsable]);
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
    await connection.commit();

    const [clients] = await pool.query("SELECT name FROM clients ORDER BY name");
    const [responsables] = await pool.query("SELECT name FROM responsables ORDER BY name");
    const [[creator]] = await pool.query("SELECT name FROM users WHERE id = ? LIMIT 1", [novedad.createdBy]);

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
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function updateNovedad(id, payload) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    await connection.query("INSERT IGNORE INTO clients (name) VALUES (?)", [payload.cliente]);
    await connection.query("INSERT IGNORE INTO responsables (name) VALUES (?)", [payload.responsable]);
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

    const [rows] = await connection.query(
      `SELECT n.id, n.remision, n.fecha, n.cliente, n.tipo, n.descripcion, n.prioridad,
              n.responsable, n.estado, n.solucion, n.created_by, u.name AS created_by_name,
              n.created_at, n.updated_at
         FROM novedades n
         LEFT JOIN users u ON u.id = n.created_by
        WHERE n.id = ?
        LIMIT 1`,
      [id]
    );

    if (!rows[0]) {
      throw new Error("Novedad no encontrada.");
    }

    await connection.commit();

    const [clients] = await pool.query("SELECT name FROM clients ORDER BY name");
    const [responsables] = await pool.query("SELECT name FROM responsables ORDER BY name");

    return {
      novedad: toNovedad(rows[0]),
      clients: clients.map(client => client.name),
      responsables: responsables.map(responsable => responsable.name)
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = {
  getBootstrap,
  getAdminDashboard,
  getUsers,
  getAdminEmails,
  createUser,
  updateUser,
  getSettings,
  updateSettings,
  findUserByCredentials,
  createNovedad,
  updateNovedad
};
