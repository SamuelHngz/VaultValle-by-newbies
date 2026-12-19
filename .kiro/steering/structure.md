---
inclusion: always
---

# Estructura del proyecto

Proyecto Next.js (App Router) con TypeScript. El código fuente vive en `src/`. Sigue esta organización y no crees carpetas de primer nivel nuevas sin justificarlo.

## Árbol de carpetas

```
.
├── .kiro/steering/          # Documentos de guía (product, tech, structure)
├── prisma/
│   ├── schema.prisma        # Modelo de datos
│   ├── migrations/          # Migraciones generadas por Prisma
│   └── semilla.ts           # Datos iniciales (carreras, semestres, materias)
├── public/                  # Recursos estáticos
├── pruebas/
│   ├── unitarias/           # Vitest
│   └── e2e/                 # Playwright
├── src/
│   ├── app/                 # Rutas, layouts y Route Handlers
│   │   ├── (publico)/       # Pantalla de ingreso y verificación de código
│   │   ├── (foro)/          # Rutas que requieren sesión
│   │   │   ├── materias/    # Navegación carrera → semestre → materia
│   │   │   ├── preguntas/   # Listado, detalle e hilos
│   │   │   ├── archivos/    # Listado y descarga
│   │   │   └── buscar/      # Búsqueda y filtros
│   │   ├── (admin)/         # Gestión de materias, usuarios, archivos y reportes
│   │   └── api/             # Route Handlers (URLs prefirmadas, auth)
│   ├── componentes/
│   │   ├── ui/              # Componentes base de shadcn/ui
│   │   └── <dominio>/       # Componentes por función (preguntas, archivos, votos, reportes)
│   ├── servicios/           # Lógica de negocio. Única capa que usa Prisma
│   ├── lib/                 # Utilidades: cliente Prisma, S3, SES, sesión, límites de frecuencia
│   ├── validaciones/        # Esquemas Zod compartidos
│   ├── tipos/               # Tipos de TypeScript compartidos
│   └── middleware.ts        # Protección de rutas por sesión y rol
├── .env.example             # Variables de entorno sin valores reales
└── README.md
```

## Reglas de organización

- **Dirección de dependencias:** `app` → `servicios` → `lib`. Los componentes y las rutas nunca importan Prisma directamente.
- **Servicios por dominio:** un archivo por dominio, por ejemplo `servicios/preguntas.ts`, `servicios/respuestas.ts`, `servicios/votos.ts`, `servicios/archivos.ts`, `servicios/reportes.ts`, `servicios/materias.ts`, `servicios/autenticacion.ts`.
- **Componentes:** un componente por archivo, con nombre en `PascalCase` y el mismo nombre que el archivo (`TarjetaPregunta.tsx`). Los componentes específicos de una ruta pueden ir junto a ella en una carpeta `_componentes/`.
- **Validaciones:** cada esquema Zod se define una vez en `validaciones/` y se reutiliza en cliente y servidor.
- **Rutas:** los nombres de carpeta en `app/` van en español y en minúsculas (`/materias`, `/preguntas`). Los archivos especiales de Next.js conservan su nombre en inglés.
- **Archivos de módulo:** `camelCase` para utilidades y servicios, `PascalCase` para componentes.
- **Pruebas:** reflejan la ruta del código que prueban. Por ejemplo, `servicios/votos.ts` se prueba en `pruebas/unitarias/servicios/votos.test.ts`.

## Control de acceso por ruta

- `(publico)`: sin sesión.
- `(foro)`: requiere sesión de cualquier rol.
- `(admin)`: requiere rol `ADMINISTRADOR`. Verifica el rol en el middleware y también en cada servicio.

## Configuración y entorno

- Variables de entorno solo en `.env.local` (ignorado por git) y en AWS. Documenta cada variable nueva en `.env.example`.
- Accede a las variables mediante un módulo único en `lib/entorno.ts`, validado con Zod. No uses `process.env` en otros archivos.
- Los alias de importación usan `@/` para apuntar a `src/`.

## Reglas para el asistente

- Antes de crear un archivo, busca si ya existe uno equivalente.
- Coloca cada archivo nuevo en la carpeta que le corresponde según esta guía.
- Cuando una función afecte a varias capas, implementa en este orden: esquema Prisma, servicio, validación, ruta o acción, componente y prueba.
