# Base de datos

La app puede usar MySQL o Supabase/Postgres.

## MySQL local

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

## Supabase/Postgres

1. Crea un proyecto en Supabase.
2. Abre SQL Editor.
3. Ejecuta el archivo:

```text
database/supabase_schema.sql
```

4. En Render usa estas variables:

```env
DATABASE_PROVIDER=postgres
DATABASE_URL=postgresql://postgres.project-ref:password@aws-0-region.pooler.supabase.com:5432/postgres
PGSSLMODE=require
```

Usa el Session Pooler de Supabase para Render si el servicio corre en una red IPv4.

## Migrar datos actuales desde MySQL a Supabase

Configura tu `.env` con la conexion MySQL de origen y agrega:

```env
SUPABASE_DB_URL=postgresql://postgres.project-ref:password@aws-0-region.pooler.supabase.com:5432/postgres
```

Luego ejecuta:

```bash
npm run db:migrate:supabase
```
