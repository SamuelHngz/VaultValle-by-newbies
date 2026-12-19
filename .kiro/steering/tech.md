---
inclusion: always
---

# Guía técnica

Foro académico para estudiantes de Univalle. Los usuarios suben archivos organizados por carrera, semestre y materia, y hacen preguntas en hilos.

## Stack

- **Framework:** Next.js (App Router) con TypeScript en modo `strict`.
- **UI:** Tailwind CSS y shadcn/ui. Interfaz completamente en español.
- **Base de datos:** PostgreSQL en Amazon RDS (o Aurora Serverless v2), con Prisma como ORM y migraciones.
- **Archivos:** Amazon S3 con bucket privado. Subida y descarga mediante URLs prefirmadas de corta duración.
- **Correo:** Amazon SES para enviar los códigos de seguridad.
- **Hosting:** AWS Amplify Hosting. Secretos en AWS Systems Manager Parameter Store o Secrets Manager.
- **Validación:** Zod en todo límite de confianza (formularios, Server Actions, Route Handlers).
- **Pruebas:** Vitest para lógica y Playwright para flujos principales.
- **Calidad:** ESLint y Prettier. Gestor de paquetes: `pnpm`.

## Idioma y nombres

- Variables, funciones, tipos, tablas y columnas se nombran en español (`calificarRespuesta`, `materiaId`, `fechaCreacion`).
- Usa `camelCase` para variables y funciones, `PascalCase` para tipos y componentes, y `snake_case` para tablas y columnas de la base de datos.
- Los nombres impuestos por frameworks o librerías se mantienen en inglés (`page.tsx`, `route.ts`, `layout.tsx`, `useState`).
- Textos de interfaz, mensajes de error y correos van en español. Los comentarios también.
- Los mensajes de commit siguen Conventional Commits.

## Arquitectura

- Usa Server Components por defecto. Añade `"use client"` solo cuando haya interactividad.
- Las mutaciones usan Server Actions o Route Handlers. Ambos delegan en una capa de servicios (`src/servicios/`), que contiene la lógica de negocio y es la única que usa Prisma.
- Los componentes no acceden a la base de datos directamente.
- Valida los permisos en el servidor en cada operación. Nunca confíes en la interfaz.
- Usa transacciones de Prisma cuando una operación escriba en varias tablas.

## Modelo de dominio

- **Jerarquía académica:** `Carrera` → `Semestre` → `Materia`. Solo los administradores crean y eliminan materias. Los estudiantes no pueden crearlas.
- **Roles:** `ESTUDIANTE` y `ADMINISTRADOR`. Los administradores gestionan materias, usuarios, archivos y reportes.
- **Contenido:** `Pregunta` (publicación principal) y `Archivo`, ambos asociados a una `Materia`.
- **Hilos:** máximo dos niveles. `Respuesta` a una pregunta y respuesta a una respuesta. Rechaza cualquier nivel más profundo.
- **Votos:** cada usuario vota una sola vez por contenido, positivo (+1) o negativo (-1). Aplica una restricción única (`usuarioId`, `contenidoId`). Un voto positivo en una respuesta equivale a marcarla como "valiosa".
- **Reportes:** un usuario reporta contenido con un motivo. El reporte llega a los administradores, que deciden entre eliminar, editar o mantener el contenido. Registra la decisión y quién la tomó.
- **Borrado:** usa borrado lógico (`eliminadoEn`) para el contenido de usuarios, para conservar el historial de moderación.

## Autenticación

- Solo se permiten correos con el dominio `@correounivalle.edu.co`. Valida el dominio en el servidor, sin distinguir mayúsculas y minúsculas.
- Inicio de sesión sin contraseña, con código de seguridad numérico de 6 dígitos enviado por correo.
- Guarda solo el hash del código. Caduca a los 10 minutos, es de un solo uso y tiene un máximo de 5 intentos.
- Aplica límite de solicitudes por correo y por IP al pedir y verificar códigos.
- La sesión usa una cookie `httpOnly`, `secure` y `sameSite=lax`.
- El primer inicio de sesión crea el usuario con rol `ESTUDIANTE`. Los administradores se asignan manualmente.

## Archivos

- Formatos permitidos: PDF, imágenes (PNG, JPG, WEBP), Word (`.doc`, `.docx`) y Markdown (`.md`).
- Valida extensión, tipo MIME y tamaño máximo (20 MB por defecto) en el servidor, no solo en el cliente.
- Genera claves de S3 propias (`carrera/semestre/materia/uuid`) y guarda el nombre original solo en la base de datos.
- Todos los usuarios autenticados pueden ver y descargar los archivos.
- La descarga usa URLs prefirmadas con `Content-Disposition: attachment`.
- Renderiza Markdown con sanitización (sin HTML crudo) para evitar XSS.
- La revisión de los archivos es manual por parte de los administradores.

## Búsqueda y filtros

- Búsqueda de texto completo con PostgreSQL usando la configuración `spanish`. No añadas un motor externo.
- Filtros: carrera, semestre, materia, fecha y más votados.
- Pagina siempre los resultados (por cursor o por página) y añade índices a las columnas usadas en filtros.
- Mantén los filtros en los parámetros de la URL para poder compartir enlaces.

## Seguridad

- Nunca guardes secretos en el código ni en los registros. Usa variables de entorno y un archivo `.env.example` sin valores reales.
- Usa solo consultas parametrizadas (Prisma). No uses SQL crudo con interpolación.
- Escapa todo contenido de usuario al mostrarlo.
- Aplica el principio de mínimo privilegio en los roles de IAM (por ejemplo, acceso a un solo bucket y a SES para enviar).
- Protege las mutaciones contra CSRF y limita la frecuencia de publicaciones, votos y reportes.

## Reglas para el asistente

- Sigue la estructura y las convenciones existentes antes de crear patrones nuevos.
- No añadas dependencias sin justificarlas.
- Escribe pruebas para la lógica de permisos, votos, límite de anidación y autenticación.
- No implementes funciones fuera del alcance descrito (por ejemplo, mensajes privados, notificaciones o contraseñas) sin que se pidan.
