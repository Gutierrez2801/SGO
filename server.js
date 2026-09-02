const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const database = require("./database");
const { notifyNovedadCreated } = require("./mailer");

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
}

function collectBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (body.length > 1_000_000) {
        req.destroy();
        reject(new Error("Body demasiado grande"));
      }
    });
    req.on("end", () => resolve(body ? JSON.parse(body) : {}));
    req.on("error", reject);
  });
}

function serveStatic(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const rawPath = url.pathname === "/" ? "/index.html" : url.pathname;
  const safePath = path.normalize(decodeURIComponent(rawPath)).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(PUBLIC_DIR, safePath);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }

    const extension = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": mimeTypes[extension] || "application/octet-stream",
      "Cache-Control": "no-store"
    });
    res.end(content);
  });
}

function validateNovedad(payload) {
  const required = ["remision", "tipo", "fecha", "cliente", "descripcion", "prioridad", "responsable", "estado"];
  const missing = required.filter(field => !String(payload[field] || "").trim());

  if (missing.length > 0) {
    return `Faltan campos obligatorios: ${missing.join(", ")}`;
  }

  return "";
}

function buildNovedadPayload(payload) {
  return {
    remision: payload.remision.trim(),
    fecha: payload.fecha,
    cliente: payload.cliente.trim(),
    tipo: payload.tipo.trim(),
    descripcion: payload.descripcion.trim(),
    prioridad: payload.prioridad.trim(),
    responsable: payload.responsable.trim(),
    estado: payload.estado.trim(),
    solucion: String(payload.solucion || "").trim()
  };
}

function validateUser(payload) {
  const required = ["name", "email", "password", "role"];
  const missing = required.filter(field => !String(payload[field] || "").trim());

  if (missing.length > 0) {
    return `Faltan campos obligatorios: ${missing.join(", ")}`;
  }

  return "";
}

function buildUserPayload(payload) {
  return {
    name: payload.name.trim(),
    email: payload.email.trim(),
    password: payload.password.trim(),
    role: payload.role.trim()
  };
}

async function handleApi(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === "GET" && url.pathname === "/api/bootstrap") {
    const userId = url.searchParams.get("userId");
    sendJson(res, 200, await database.getBootstrap(userId));
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/admin/novedades") {
    sendJson(res, 200, await database.getAdminDashboard());
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/admin/users") {
    sendJson(res, 200, { users: await database.getUsers() });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/admin/users") {
    const payload = await collectBody(req);
    const validationError = validateUser(payload);

    if (validationError) {
      sendJson(res, 400, { message: validationError });
      return;
    }

    const users = await database.createUser({
      id: crypto.randomUUID(),
      ...buildUserPayload(payload)
    });
    sendJson(res, 201, { users });
    return;
  }

  const userUpdateMatch = url.pathname.match(/^\/api\/admin\/users\/([^/]+)$/);
  if (req.method === "PUT" && userUpdateMatch) {
    const payload = await collectBody(req);
    const validationError = validateUser(payload);

    if (validationError) {
      sendJson(res, 400, { message: validationError });
      return;
    }

    const users = await database.updateUser(decodeURIComponent(userUpdateMatch[1]), buildUserPayload(payload));
    sendJson(res, 200, { users });
    return;
  }

  if (req.method === "DELETE" && userUpdateMatch) {
    const users = await database.deleteUser(decodeURIComponent(userUpdateMatch[1]));
    sendJson(res, 200, { users, message: "Usuario eliminado correctamente." });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/admin/settings") {
    sendJson(res, 200, { settings: await database.getSettings() });
    return;
  }

  if (req.method === "PUT" && url.pathname === "/api/admin/settings") {
    const payload = await collectBody(req);
    sendJson(res, 200, { settings: await database.updateSettings(payload) });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/login") {
    const payload = await collectBody(req);
    const user = await database.findUserByCredentials(payload.email, payload.password);

    if (!user) {
      sendJson(res, 401, { message: "Usuario o contrasena incorrectos." });
      return;
    }

    sendJson(res, 200, {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/novedades") {
    const payload = await collectBody(req);
    const validationError = validateNovedad(payload);

    if (validationError) {
      sendJson(res, 400, { message: validationError });
      return;
    }

    const novedad = {
      id: crypto.randomUUID(),
      ...buildNovedadPayload(payload),
      createdBy: String(payload.createdBy || "").trim(),
      activityId: crypto.randomUUID()
    };

    const result = await database.createNovedad(novedad);
    sendJson(res, 201, result);

    database.getAdminEmails()
      .then(recipients => notifyNovedadCreated(result.novedad, recipients))
      .catch(error => {
        console.error("No fue posible enviar el correo de novedad:", error.message);
      });
    return;
  }

  const updateMatch = url.pathname.match(/^\/api\/novedades\/([^/]+)$/);
  if (req.method === "PUT" && updateMatch) {
    const payload = await collectBody(req);
    const validationError = validateNovedad(payload);

    if (validationError) {
      sendJson(res, 400, { message: validationError });
      return;
    }

    const id = decodeURIComponent(updateMatch[1]);
    sendJson(res, 200, await database.updateNovedad(id, buildNovedadPayload(payload)));
    return;
  }

  if (req.method === "DELETE" && updateMatch) {
    const result = await database.deleteNovedad(decodeURIComponent(updateMatch[1]));
    sendJson(res, 200, { ...result, message: "Novedad eliminada correctamente." });
    return;
  }

  sendJson(res, 404, { message: "Ruta no encontrada." });
}

const server = http.createServer((req, res) => {
  if (req.url.startsWith("/api/")) {
    handleApi(req, res).catch(error => {
      sendJson(res, 500, { message: error.message || "Error interno." });
    });
    return;
  }

  serveStatic(req, res);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`SGO disponible en el puerto ${PORT}`);
});
