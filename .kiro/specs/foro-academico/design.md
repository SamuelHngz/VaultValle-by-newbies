# Documento de diseño

## Visión general

Aplicación Next.js (App Router, TypeScript) desplegada en AWS Amplify. Usa PostgreSQL (RDS) con Prisma, S3 para archivos y SES para los códigos de seguridad. La lógica de negocio está en `src/servicios/`, que es la única capa con acceso a Prisma.

## Arquitectura

```mermaid
flowchart LR
    Navegador --> Amplify[Next.js en Amplify]
    Amplify --> Servicios[Capa de servicios]
    Servicios --> RDS[(PostgreSQL RDS)]
    Servicios --> S3[(S3 privado)]
    Servicios --> SES[Amazon SES]
    Navegador -- URL prefirmada --> S3
```

- Las rutas y las Server Actions validan la entrada con Zod y llaman a los servicios.
- El middleware protege las rutas por sesión y rol. Cada servicio vuelve a verificar los permisos.
- Los archivos se suben y descargan directamente contra S3 con URLs prefirmadas de corta duración.

## Modelo de datos

```mermaid
erDiagram
    CARRERA ||--o{ SEMESTRE : tiene
    SEMESTRE ||--o{ MATERIA : tiene
    MATERIA ||--o{ PREGUNTA : contiene
    MATERIA ||--o{ ARCHIVO : contiene
    USUARIO ||--o{ PREGUNTA : escribe
    USUARIO ||--o{ RESPUESTA : escribe
    USUARIO ||--o{ ARCHIVO : sube
    PREGUNTA ||--o{ RESPUESTA : recibe
    RESPUESTA ||--o{ RESPUESTA : "responde a"
    USUARIO ||--o{ VOTO : emite
    USUARIO ||--o{ REPORTE : crea
    USUARIO ||--o{ CODIGO_ACCESO : solicita
```

### Tablas principales

| Tabla | Campos clave |
|---|---|
| `usuarios` | `id`, `correo` (único), `rol` (`ESTUDIANTE` \| `ADMINISTRADOR`), `fecha_creacion` |
| `codigos_acceso` | `id`, `correo`, `hash_codigo`, `expira_en`, `intentos`, `usado_en` |
| `limites_frecuencia` | `clave` (por ejemplo `solicitar:correo:<correo>`), `inicio_ventana`, `conteo`. Se guarda en la base porque Amplify ejecuta varias instancias y la memoria no se comparte |
| `carreras` | `id`, `nombre` (único) |
| `semestres` | `id`, `carrera_id`, `numero` (único con `carrera_id`) |
| `materias` | `id`, `semestre_id`, `nombre` (único con `semestre_id`), `eliminado_en` |
| `preguntas` | `id`, `materia_id`, `autor_id`, `titulo`, `contenido`, `puntaje`, `busqueda` (tsvector), `eliminado_en` |
| `respuestas` | `id`, `pregunta_id`, `respuesta_padre_id` (nulo en primer nivel), `autor_id`, `contenido`, `puntaje`, `eliminado_en` |
| `archivos` | `id`, `materia_id`, `autor_id`, `nombre_original`, `clave_s3`, `tipo_mime`, `tamano_bytes`, `puntaje`, `busqueda`, `eliminado_en` |
| `votos` | `id`, `usuario_id`, `tipo_contenido`, `contenido_id`, `valor` (+1 \| -1). Único (`usuario_id`, `tipo_contenido`, `contenido_id`) |
| `reportes` | `id`, `reportante_id`, `tipo_contenido`, `contenido_id`, `motivo`, `estado` (`PENDIENTE` \| `RESUELTO`), `decision` (`ELIMINAR` \| `EDITAR` \| `MANTENER`), `resuelto_por_id`, `resuelto_en` |

### Decisiones del modelo

- **Dos niveles:** una respuesta con `respuesta_padre_id` solo es válida si su padre tiene `respuesta_padre_id` nulo. El servicio lo verifica y rechaza lo contrario.
- **Votos polimórficos:** `tipo_contenido` (`PREGUNTA`, `RESPUESTA`, `ARCHIVO`) y `contenido_id` evitan una tabla por tipo. El campo `puntaje` del contenido se actualiza dentro de la misma transacción que el voto.
- **Reporte único:** restricción única (`reportante_id`, `tipo_contenido`, `contenido_id`).
- **Borrado lógico:** `eliminado_en` conserva el historial de moderación. Las consultas excluyen los registros eliminados.
- **Búsqueda:** columna `tsvector` con configuración `spanish` e índice GIN.

## Componentes y servicios

| Servicio | Responsabilidad |
|---|---|
| `autenticacion` | Generar, enviar y verificar códigos. Crear usuario y sesión |
| `materias` | Listar jerarquía. Crear y eliminar (solo administrador) |
| `preguntas` | Crear, editar, eliminar y consultar preguntas |
| `respuestas` | Crear respuestas con control de nivel. Editar y eliminar |
| `votos` | Registrar voto único y actualizar puntaje en transacción |
| `archivos` | Validar, generar URL de subida y descarga, registrar metadatos |
| `busqueda` | Búsqueda de texto completo, filtros y paginación por cursor |
| `reportes` | Crear reportes y resolverlos (solo administrador) |

## Flujos clave

### Inicio de sesión

1. El usuario envía su correo. El servidor valida el dominio y aplica el límite de frecuencia.
2. Se genera un código de 6 dígitos, se guarda su hash con expiración de 10 minutos y se envía por SES.
3. El usuario envía el código. El servidor compara el hash, cuenta intentos y marca el código como usado.
4. Si es correcto, se crea el usuario si no existe y se emite una cookie de sesión `httpOnly`, `secure`, `sameSite=lax`.

### Subida de archivo

1. El cliente solicita permiso de subida con nombre, tipo y tamaño. El servidor valida formato y límite de 20 MB.
2. El servidor genera una clave `carrera/semestre/materia/uuid` y una URL prefirmada de subida.
3. El cliente sube a S3 y confirma. El servidor registra los metadatos en `archivos`.

### Moderación

1. Un usuario reporta un contenido. Se crea un reporte `PENDIENTE`.
2. Un administrador abre la cola de reportes y elige eliminar, editar o mantener.
3. El servidor aplica la decisión y registra quién la tomó y cuándo.

## Manejo de errores

- Errores de validación devuelven mensajes en español por campo.
- Errores de permisos devuelven un mensaje genérico sin revelar si el recurso existe.
- Errores inesperados se registran en el servidor sin datos sensibles y se muestran como un mensaje general.

## Seguridad

- Dominio de correo validado en el servidor. Códigos guardados solo como hash.
- Límite de frecuencia en códigos, publicaciones, votos y reportes.
- Bucket S3 privado con rol de IAM de mínimo privilegio.
- Contenido de usuario escapado. Markdown sanitizado sin HTML crudo.
- Consultas solo mediante Prisma, sin SQL con interpolación.

## Estrategia de pruebas

- **Unitarias (Vitest):** validación de dominio, expiración e intentos de códigos, límite de dos niveles, voto único y permisos por rol.
- **Integración:** servicios contra una base PostgreSQL de prueba.
- **E2E (Playwright):** inicio de sesión, publicar pregunta, responder, votar, subir y descargar archivo, reportar y resolver.

## Decisiones abiertas

- Política para el contenido de una materia eliminada (archivar, mover o bloquear el borrado si tiene contenido).
- Mecanismo de asignación de administradores (script, consola o variable de entorno).
