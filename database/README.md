# Base de datos MySQL

La app usa MySQL con estas variables:

```env
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=tu_contrasena
MYSQL_DATABASE=sgo_suite
```

Pasos:

1. Copia `.env.example` como `.env`.
2. Cambia `MYSQL_PASSWORD` por la contrasena real de MySQL.
3. Ejecuta `npm run db:init`.
4. Reinicia la app con `npm start`.

El script `npm run db:init` crea la base `sgo_suite`, crea las tablas y migra los datos actuales de `data/db.json`.

Tambien puedes ver o importar la base completa desde:

```text
database/sgo_suite_full.sql
```

Ese archivo contiene la estructura de las tablas y los registros actuales exportados desde MySQL local.
