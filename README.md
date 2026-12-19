# Foro académico Univalle

Foro para estudiantes de la Universidad del Valle. Permite compartir material de estudio y resolver dudas en un solo lugar, organizado por carrera, semestre y materia. El acceso es solo con correo `@correounivalle.edu.co` y un código de seguridad enviado al correo, sin contraseña.

Proyecto de la Kirothon (AWS Student Builder Group Univalle, 19 de diciembre de 2026).

## Stack

Next.js 16 (App Router) con TypeScript, Tailwind CSS y shadcn/ui, PostgreSQL con Prisma 7, Amazon S3, Amazon SES y AWS Amplify Hosting. Pruebas con Vitest y Playwright. Gestor de paquetes: `pnpm`.

## Cómo ejecutar la solución

> Estado: el código se construye siguiendo `.kiro/specs/foro-academico/tasks.md`. Las tareas marcadas con `[x]` están terminadas.

Requisitos: Node.js 22 o 24 (versiones que soporta Prisma 7), `pnpm` y una base de datos PostgreSQL.

```bash
pnpm install                 # también genera el cliente de Prisma
cp .env.example .env.local   # completar los valores (ver .env.example)
pnpm bd:migrar               # aplica las migraciones
pnpm bd:semilla              # carreras, semestres, materias y administrador inicial
pnpm dev
```

La aplicación queda en `http://localhost:3000`. Para probar sin Amazon SES en local, usa `ENVIO_CORREO="consola"` en `.env.local`: el código aparece en la terminal del servidor.

### Base de datos local con `prisma dev`

En desarrollo usamos `prisma dev`, el PostgreSQL local de Prisma 7 (basado en PGlite). No hace falta instalar PostgreSQL y soporta la búsqueda en español (`to_tsvector('spanish', ...)`).

```bash
pnpm prisma dev --name foro-univalle --detach   # arranca en segundo plano
pnpm prisma dev ls                              # muestra la URL de conexión
pnpm prisma dev stop foro-univalle              # detiene el servidor
```

Luego crea `.env.local` a partir de `.env.example` y completa:

- `DATABASE_URL`: la URL que muestra `prisma dev ls`, por ejemplo `postgres://postgres:postgres@localhost:51214/template1?sslmode=disable`.
- `SHADOW_DATABASE_URL`: la misma URL con el puerto siguiente (`51215`). `prisma migrate dev` la necesita. Sin ella, Prisma crea la base sombra copiando `template1`, que ya tiene las tablas, y la migración falla.
- `SECRETO_SESION`: un valor aleatorio de 32 caracteres o más (el comando para generarlo está en `.env.example`).
- `ENVIO_CORREO="consola"` y valores de ejemplo para `CORREO_REMITENTE`, `S3_REGION` y `S3_BUCKET`.

Después ejecuta `pnpm bd:migrar`. Si `prisma migrate dev` propone `ALTER COLUMN "busqueda" DROP DEFAULT` en `preguntas` o `archivos`, quita esas sentencias de la migración antes de aplicarla. Prisma no reconoce las columnas `tsvector` generadas.

Otros comandos:

| Comando | Qué hace |
|---|---|
| `pnpm pruebas` | Pruebas unitarias con Vitest |
| `pnpm pruebas:e2e` | Pruebas de flujos con Playwright (antes: `pnpm exec playwright install chromium`) |
| `pnpm tipos` | Revisión de tipos de TypeScript |
| `pnpm lint` | ESLint |
| `pnpm formato` | Formatea el código con Prettier |

## Cómo usamos Kiro

Kiro es la herramienta principal de desarrollo. Todo lo que está en `.kiro/` se versiona en este repositorio.

### Specs

La funcionalidad principal está en `.kiro/specs/foro-academico/`:

- `requirements.md`: historias de usuario y criterios de aceptación.
- `design.md`: arquitectura, modelo de datos, flujos y decisiones abiertas.
- `tasks.md`: plan de implementación que Kiro ejecuta tarea por tarea. Las tareas terminadas se marcan con `[x]`.

### Steering

Reglas del proyecto en `.kiro/steering/`:

- `product.md`: propósito, roles, funcionalidades y lo que queda fuera de alcance.
- `tech.md`: stack, nombres en español, arquitectura, autenticación, archivos y seguridad.
- `structure.md`: árbol de carpetas, dirección de dependencias y control de acceso por ruta.

### Hooks

Pendiente de definir. Se documentará aquí cada hook que se agregue en `.kiro/hooks/`.

### MCP

Pendiente de definir. Se documentará aquí cada servidor de `.kiro/settings/mcp.json` que se use de verdad, sin claves ni tokens (solo `${VARIABLE}`).

### Powers

Pendiente de definir. Los powers no quedan en `.kiro/`, por eso se explican aquí: cuál se instaló, para qué y qué resolvió.

### Skills

Pendiente de definir. Se documentará aquí cada skill de `.kiro/skills/<nombre>/SKILL.md`.

### Modos del chat

Se trabaja en modo Spec para la funcionalidad principal y con permisos en Supervised para revisar los cambios en archivos.
