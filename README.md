# Foro académico Univalle

Foro para estudiantes de la Universidad del Valle. Permite compartir material de estudio y resolver dudas en un solo lugar, organizado por carrera, semestre y materia. El acceso es solo con correo `@correounivalle.edu.co` y un código de seguridad enviado al correo, sin contraseña.

Proyecto de la Kirothon (AWS Student Builder Group Univalle, 19 de diciembre de 2026).

## Stack

Next.js (App Router) con TypeScript, Tailwind CSS y shadcn/ui, PostgreSQL con Prisma, Amazon S3, Amazon SES y AWS Amplify Hosting. Pruebas con Vitest y Playwright. Gestor de paquetes: `pnpm`.

## Cómo ejecutar la solución

> Estado: el código de la aplicación se está construyendo siguiendo `.kiro/specs/foro-academico/tasks.md`. Estas instrucciones se completan al terminar la tarea 1.

Requisitos: Node.js 20 o superior, `pnpm` y una base de datos PostgreSQL.

```bash
pnpm install
cp .env.example .env.local   # completar los valores (ver .env.example)
pnpm prisma migrate dev
pnpm prisma db seed
pnpm dev
```

La aplicación queda en `http://localhost:3000`.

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
