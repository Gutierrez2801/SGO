const fs = require("fs");
const path = require("path");

function loadEnvFile() {
  const envPath = path.join(__dirname, ".env");

  if (!fs.existsSync(envPath)) {
    return;
  }

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const separator = trimmed.indexOf("=");
    if (separator === -1) {
      continue;
    }

    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim().replace(/^"|"$/g, "");

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function parseMysqlUrl(mysqlUrl) {
  if (!mysqlUrl) {
    return {};
  }

  const url = new URL(mysqlUrl);

  return {
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, "")
  };
}

function getMysqlConfig(options = {}) {
  loadEnvFile();
  const urlConfig = parseMysqlUrl(process.env.MYSQL_URL || process.env.DATABASE_URL);

  return {
    host: process.env.MYSQL_HOST || process.env.MYSQLHOST || urlConfig.host || "localhost",
    port: Number(process.env.MYSQL_PORT || process.env.MYSQLPORT || urlConfig.port || 3306),
    user: process.env.MYSQL_USER || process.env.MYSQLUSER || urlConfig.user || "root",
    password: process.env.MYSQL_PASSWORD || process.env.MYSQLPASSWORD || urlConfig.password || "",
    database: options.includeDatabase === false ? undefined : (
      process.env.MYSQL_DATABASE || process.env.MYSQLDATABASE || urlConfig.database || "sgo_suite"
    ),
    waitForConnections: true,
    connectionLimit: 10,
    dateStrings: true,
    multipleStatements: Boolean(options.multipleStatements)
  };
}

module.exports = {
  getMysqlConfig,
  loadEnvFile
};
