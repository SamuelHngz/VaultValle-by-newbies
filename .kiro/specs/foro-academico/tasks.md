# Plan de implementación

- [x] 1. Configurar el proyecto
  - [x] 1.1 Crear el proyecto Next.js con TypeScript estricto, Tailwind, shadcn/ui, ESLint, Prettier y pnpm
    - Crear la estructura de carpetas de `structure.md` y el alias `@/`
    - _Requisitos: 9.1, 9.2_
  - [x] 1.2 Crear `lib/entorno.ts` con validación Zod y el archivo `.env.example`
    - _Requisitos: 1.7_
  - [x] 1.3 Configurar Vitest y Playwright
    - _Requisitos: todos_

- [-] 2. Modelo de datos
  - [x] 2.1 Definir el esquema Prisma con todas las tablas, restricciones únicas e índices
    - Incluir `tsvector` con índice GIN para preguntas y archivos
    - _Requisitos: 2.1, 5.2, 6.2, 7.1, 8.5_
  - [-] 2.2 Generar la migración inicial y el cliente Prisma en `lib/`
    - Pendiente: aplicar la migración contra una base PostgreSQL real
  - [-] 2.3 Crear `prisma/semilla.ts` con carreras, semestres y materias de ejemplo, y un administrador inicial
    - Pendiente: ejecutar la semilla contra una base PostgreSQL real
    - _Requisitos: 2.1_

- [-] 3. Autenticación por código
  - [x] 3.1 Crear esquemas Zod para correo y código en `validaciones/`
    - _Requisitos: 1.1_
  - [~] 3.2 Implementar `servicios/autenticacion.ts`: generar, hashear, enviar por SES y verificar códigos
    - Aplicar expiración de 10 minutos, 5 intentos y uso único
    - _Requisitos: 1.1, 1.2, 1.3, 1.4, 1.5_
  - [~] 3.3 Implementar el límite de frecuencia por correo e IP
    - _Requisitos: 1.7_
  - [~] 3.4 Implementar la sesión con cookie segura y el middleware de protección por sesión y rol
    - _Requisitos: 1.6_
  - [~] 3.5 Crear las pantallas de ingreso y verificación en `(publico)`
    - _Requisitos: 1.1, 1.2, 9.1_
  - [ ]* 3.6 Escribir pruebas unitarias de dominio, expiración, intentos y creación de usuario
    - _Requisitos: 1.1–1.5_

- [ ] 4. Materias
  - [~] 4.1 Implementar `servicios/materias.ts`: listar jerarquía, crear y eliminar con verificación de rol
    - _Requisitos: 2.1, 2.2, 2.3_
  - [~] 4.2 Crear la navegación carrera → semestre → materia en `(foro)/materias`
    - _Requisitos: 2.1_
  - [~] 4.3 Crear la gestión de materias en `(admin)` con confirmación al eliminar
    - _Requisitos: 2.2, 2.4_
  - [ ]* 4.4 Escribir pruebas de permisos por rol
    - _Requisitos: 2.3_

- [ ] 5. Preguntas y respuestas
  - [~] 5.1 Implementar `servicios/preguntas.ts` con crear, editar, eliminar y consultar
    - _Requisitos: 4.1, 4.2, 4.3_
  - [~] 5.2 Implementar `servicios/respuestas.ts` con control de dos niveles
    - _Requisitos: 5.1, 5.2, 5.3_
  - [~] 5.3 Crear las pantallas de listado, detalle e hilo con formularios de pregunta y respuesta
    - _Requisitos: 4.1, 5.4_
  - [ ]* 5.4 Escribir pruebas del límite de anidación y la edición por autor
    - _Requisitos: 4.3, 5.3_

- [ ] 6. Votos de utilidad
  - [~] 6.1 Implementar `servicios/votos.ts` con voto único, positivo o negativo, y actualización de puntaje en transacción
    - _Requisitos: 6.1, 6.2, 6.4_
  - [~] 6.2 Crear el componente de voto y mostrar la etiqueta "valiosa" en las respuestas
    - _Requisitos: 6.3_
  - [ ]* 6.3 Escribir pruebas de voto duplicado y consistencia del puntaje
    - _Requisitos: 6.2, 6.4_

- [ ] 7. Archivos
  - [~] 7.1 Configurar el cliente de S3 y los esquemas de validación de formato, tipo MIME y tamaño
    - _Requisitos: 3.1, 3.2, 3.3_
  - [~] 7.2 Implementar `servicios/archivos.ts` y las rutas para URL prefirmada de subida y descarga
    - _Requisitos: 3.1, 3.4_
  - [~] 7.3 Crear la pantalla de subida y el listado de archivos por materia
    - _Requisitos: 3.1, 3.4_
  - [~] 7.4 Mostrar archivos Markdown con sanitización
    - _Requisitos: 3.5_
  - [~] 7.5 Crear en `(admin)` la revisión, edición y eliminación de archivos
    - _Requisitos: 3.6_
  - [ ]* 7.6 Escribir pruebas de validación de formato y tamaño
    - _Requisitos: 3.2, 3.3_

- [ ] 8. Búsqueda y filtros
  - [~] 8.1 Implementar `servicios/busqueda.ts` con texto completo en español, filtros combinables y paginación por cursor
    - _Requisitos: 7.1, 7.2, 7.3, 7.4_
  - [~] 8.2 Crear la pantalla `buscar` con filtros que se conservan en la URL
    - _Requisitos: 7.2, 7.4_
  - [ ]* 8.3 Escribir pruebas de combinación de filtros y orden por más votados
    - _Requisitos: 7.2, 7.3_

- [ ] 9. Reportes y moderación
  - [~] 9.1 Implementar `servicios/reportes.ts`: crear reporte único por usuario y contenido, y resolver con decisión registrada
    - _Requisitos: 8.1, 8.3, 8.4, 8.5_
  - [~] 9.2 Añadir el botón de reportar con motivo en preguntas, respuestas y archivos
    - _Requisitos: 8.1_
  - [~] 9.3 Crear la cola de reportes en `(admin)` con las acciones eliminar, editar y mantener
    - _Requisitos: 8.2, 8.3, 8.4_
  - [ ]* 9.4 Escribir pruebas de reporte duplicado y registro de la decisión
    - _Requisitos: 8.4, 8.5_

- [ ] 10. Interfaz y calidad
  - [~] 10.1 Revisar que todos los textos, errores y correos estén en español
    - _Requisitos: 9.1, 9.3_
  - [~] 10.2 Revisar el diseño adaptable en móvil, tableta y escritorio
    - _Requisitos: 9.2_
  - [ ]* 10.3 Escribir pruebas E2E de los flujos principales con Playwright
    - _Requisitos: todos_

- [ ] 11. Despliegue en AWS
  - [~] 11.1 Crear RDS PostgreSQL, bucket S3 privado, identidad verificada en SES y roles de IAM de mínimo privilegio
    - _Requisitos: 3.4, 1.2_
  - [~] 11.2 Configurar Amplify Hosting con variables de entorno y secretos
  - [~] 11.3 Ejecutar migraciones y semilla en el entorno de producción

- [ ] 12. Decisiones abiertas
  - [~] 12.1 Definir la política para el contenido de una materia eliminada
    - _Requisitos: 2.4_
  - [~] 12.2 Definir cómo se asignan los administradores
    - _Requisitos: 1.5_
