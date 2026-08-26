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

function parseDatabaseUrl(databaseUrl, defaultPort) {
  if (!databaseUrl) {
    return {};
  }

  const url = new URL(databaseUrl);

  return {
    host: url.hostname,
    port: Number(url.port || defaultPort),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, "")
  };
}

function isPostgresUrl(databaseUrl) {
  return /^postgres(ql)?:\/\//i.test(String(databaseUrl || ""));
}

function getDatabaseProvider() {
  loadEnvFile();

  if (process.env.DATABASE_PROVIDER) {
    return process.env.DATABASE_PROVIDER.toLowerCase();
  }

  if (isPostgresUrl(process.env.DATABASE_URL || process.env.POSTGRES_URL)) {
    return "postgres";
  }

  return "mysql";
}

function getMysqlConfig(options = {}) {
  loadEnvFile();
  const urlConfig = parseDatabaseUrl(process.env.MYSQL_URL || "", 3306);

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

function getPostgresConfig() {
  loadEnvFile();
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  const urlConfig = parseDatabaseUrl(connectionString || "", 5432);
  const sslEnabled = String(process.env.PGSSLMODE || process.env.POSTGRES_SSL || "require").toLowerCase() !== "disable";

  if (connectionString) {
    return {
      connectionString,
      ssl: sslEnabled ? { rejectUnauthorized: false } : false
    };
  }

  return {
    host: process.env.POSTGRES_HOST || urlConfig.host || "localhost",
    port: Number(process.env.POSTGRES_PORT || urlConfig.port || 5432),
    user: process.env.POSTGRES_USER || urlConfig.user || "postgres",
    password: process.env.POSTGRES_PASSWORD || urlConfig.password || "",
    database: process.env.POSTGRES_DATABASE || urlConfig.database || "postgres",
    ssl: sslEnabled ? { rejectUnauthorized: false } : false
  };
}

module.exports = {
  getDatabaseProvider,
  getMysqlConfig,
  getPostgresConfig,
  loadEnvFile
};
