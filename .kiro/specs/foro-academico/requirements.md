# Documento de requisitos

## Introducción

Foro académico para estudiantes de la Universidad del Valle. Los usuarios se autentican con su correo institucional, suben archivos organizados por carrera, semestre y materia, y hacen preguntas en hilos. Los administradores gestionan materias, archivos y reportes.

## Glosario

- **Sistema:** la aplicación web del foro.
- **Estudiante:** usuario con rol `ESTUDIANTE`.
- **Administrador:** usuario con rol `ADMINISTRADOR`.
- **Materia:** apartado creado por un administrador, ubicado dentro de un semestre de una carrera.
- **Hilo:** pregunta con sus respuestas. Admite dos niveles: respuestas a la pregunta y respuestas a esas respuestas.
- **Código de seguridad:** código numérico de 6 dígitos enviado por correo para iniciar sesión.

## Requisitos

### Requisito 1: Autenticación con correo institucional

**Historia de usuario:** Como estudiante, quiero iniciar sesión con mi correo institucional y un código de seguridad, para acceder al foro sin contraseña.

#### Criterios de aceptación

1. CUANDO un usuario solicita un código con un correo que no termina en `@correounivalle.edu.co`, EL Sistema DEBERÁ rechazar la solicitud con un mensaje en español.
2. CUANDO un usuario solicita un código con un correo válido, EL Sistema DEBERÁ enviar al correo un código de 6 dígitos que caduca a los 10 minutos.
3. CUANDO un usuario ingresa un código correcto y vigente, EL Sistema DEBERÁ iniciar la sesión e invalidar el código.
4. CUANDO un usuario ingresa un código incorrecto 5 veces, EL Sistema DEBERÁ invalidar el código y exigir uno nuevo.
5. CUANDO un correo válido inicia sesión por primera vez, EL Sistema DEBERÁ crear el usuario con rol `ESTUDIANTE`, salvo que el correo figure en la variable `CORREOS_ADMINISTRADORES` (ver Requisito 10), en cuyo caso DEBERÁ crearlo con rol `ADMINISTRADOR`.
6. MIENTRAS un usuario no tenga sesión, EL Sistema DEBERÁ denegar el acceso a todo contenido del foro.
7. EL Sistema DEBERÁ limitar la frecuencia de solicitudes y verificaciones de código por correo y por IP.

### Requisito 2: Gestión de materias

**Historia de usuario:** Como administrador, quiero crear y eliminar materias, para mantener la estructura académica del foro.

#### Criterios de aceptación

1. EL Sistema DEBERÁ organizar las materias en la jerarquía carrera, semestre y materia.
2. CUANDO un administrador crea una materia con carrera y semestre válidos, EL Sistema DEBERÁ guardarla y mostrarla a todos los usuarios.
3. CUANDO un estudiante intenta crear o eliminar una materia, EL Sistema DEBERÁ denegar la acción.
4. CUANDO un administrador elimina una materia, EL Sistema DEBERÁ pedir confirmación indicando cuántas preguntas y archivos se archivarán.
5. CUANDO un administrador confirma la eliminación de una materia, EL Sistema DEBERÁ archivar en una sola transacción la materia, sus preguntas, las respuestas de esas preguntas y sus archivos, con la misma marca de tiempo, sin borrar físicamente ningún dato ni objeto almacenado.
6. SI el archivado de una materia falla en algún paso, ENTONCES EL Sistema DEBERÁ revertir la operación completa y no archivar contenido parcialmente.
7. MIENTRAS un contenido esté archivado, EL Sistema DEBERÁ excluirlo de los listados, las consultas y la búsqueda.
8. CUANDO un usuario solicita la descarga de un archivo archivado, EL Sistema DEBERÁ responder que el archivo no fue encontrado y no generar la URL temporal.
9. MIENTRAS una materia esté archivada, EL Sistema DEBERÁ rechazar la creación de preguntas, respuestas y archivos en ella con un mensaje en español.
10. CUANDO se archiva una materia, EL Sistema DEBERÁ conservar los votos y los reportes del contenido archivado.
11. MIENTRAS un reporte pendiente se refiera a contenido archivado, EL Sistema DEBERÁ mantenerlo en la cola de los administradores, mostrarlo como "contenido archivado" y no resolverlo automáticamente.

### Requisito 3: Subida y descarga de archivos

**Historia de usuario:** Como estudiante, quiero subir y descargar archivos en la materia correspondiente, para compartir y obtener material de estudio.

#### Criterios de aceptación

1. CUANDO un estudiante sube un archivo PDF, imagen (PNG, JPG, WEBP), Word (`.doc`, `.docx`) o Markdown (`.md`) de hasta 20 MB a una materia, EL Sistema DEBERÁ guardarlo y asociarlo a esa materia.
2. CUANDO un archivo tiene un formato no permitido o supera el tamaño máximo, EL Sistema DEBERÁ rechazarlo con un mensaje que indique el motivo.
3. EL Sistema DEBERÁ validar extensión, tipo MIME y tamaño en el servidor.
4. CUANDO un usuario autenticado solicita descargar un archivo, EL Sistema DEBERÁ entregarlo mediante una URL temporal.
5. CUANDO se muestra un archivo Markdown, EL Sistema DEBERÁ sanitizar el contenido sin permitir HTML crudo.
6. EL Sistema DEBERÁ permitir que los administradores revisen, editen y eliminen archivos.

### Requisito 4: Preguntas

**Historia de usuario:** Como estudiante, quiero publicar preguntas sobre una materia, para resolver mis dudas.

#### Criterios de aceptación

1. CUANDO un estudiante publica una pregunta con título y contenido en una materia, EL Sistema DEBERÁ guardarla y mostrarla en esa materia.
2. CUANDO el título o el contenido están vacíos, EL Sistema DEBERÁ rechazar la publicación con un mensaje de validación.
3. EL Sistema DEBERÁ permitir que el autor edite o elimine su propia pregunta.

### Requisito 5: Hilos de respuestas

**Historia de usuario:** Como estudiante, quiero responder preguntas y otras respuestas, para participar en la conversación.

#### Criterios de aceptación

1. CUANDO un usuario responde a una pregunta, EL Sistema DEBERÁ crear una respuesta de primer nivel.
2. CUANDO un usuario responde a una respuesta de primer nivel, EL Sistema DEBERÁ crear una respuesta de segundo nivel.
3. CUANDO un usuario intenta responder a una respuesta de segundo nivel, EL Sistema DEBERÁ rechazar la acción.
4. EL Sistema DEBERÁ mostrar las respuestas agrupadas bajo su elemento padre.

### Requisito 6: Votos de utilidad

**Historia de usuario:** Como estudiante, quiero votar el contenido, para destacar lo útil y señalar lo que no lo es.

#### Criterios de aceptación

1. CUANDO un usuario vota un contenido, EL Sistema DEBERÁ registrar un voto positivo (+1) o negativo (-1).
2. CUANDO un usuario intenta votar de nuevo el mismo contenido, EL Sistema DEBERÁ rechazar el voto duplicado.
3. CUANDO una respuesta recibe un voto positivo, EL Sistema DEBERÁ reflejarlo como "valiosa" en su contador.
4. EL Sistema DEBERÁ mostrar el puntaje total de cada contenido.

### Requisito 7: Búsqueda y filtros

**Historia de usuario:** Como estudiante, quiero buscar y filtrar contenido, para encontrar rápido lo que necesito.

#### Criterios de aceptación

1. CUANDO un usuario ingresa un texto de búsqueda, EL Sistema DEBERÁ devolver preguntas y archivos que coincidan, usando búsqueda de texto completo en español.
2. EL Sistema DEBERÁ permitir filtrar por carrera, semestre, materia, fecha y más votados.
3. CUANDO se aplican varios filtros, EL Sistema DEBERÁ combinarlos.
4. EL Sistema DEBERÁ paginar los resultados y conservar los filtros en la URL.

### Requisito 8: Reportes y moderación

**Historia de usuario:** Como usuario, quiero reportar contenido inapropiado, para que los administradores lo gestionen.

#### Criterios de aceptación

1. CUANDO un usuario reporta un contenido con un motivo, EL Sistema DEBERÁ crear un reporte y ponerlo a disposición de los administradores.
2. MIENTRAS un reporte esté pendiente, EL Sistema DEBERÁ mantener visible el contenido reportado.
3. CUANDO un administrador resuelve un reporte, EL Sistema DEBERÁ permitirle eliminar, editar o mantener el contenido.
4. CUANDO se resuelve un reporte, EL Sistema DEBERÁ registrar la decisión, el administrador y la fecha.
5. CUANDO un usuario ya reportó un contenido, EL Sistema DEBERÁ impedir un segundo reporte del mismo usuario sobre ese contenido.

### Requisito 9: Interfaz y accesibilidad

**Historia de usuario:** Como estudiante, quiero una interfaz clara en español que funcione en mi teléfono, para usar el foro desde cualquier lugar.

#### Criterios de aceptación

1. EL Sistema DEBERÁ mostrar toda la interfaz, mensajes y correos en español.
2. EL Sistema DEBERÁ adaptarse a pantallas de móvil, tableta y escritorio.
3. CUANDO ocurre un error, EL Sistema DEBERÁ mostrar un mensaje que indique qué pasó y cómo corregirlo, sin detalles técnicos.

### Requisito 10: Asignación y gestión de administradores

**Historia de usuario:** Como administrador, quiero asignar y quitar el rol de administrador de forma controlada, para delegar la moderación sin dejar el sistema sin administradores.

#### Criterios de aceptación

1. EL Sistema DEBERÁ leer la variable de entorno `CORREOS_ADMINISTRADORES`, una lista de correos separada por comas, y validar que cada correo tenga el dominio `@correounivalle.edu.co`, comparándolo en minúsculas. La variable es opcional y puede estar vacía.
2. SI la variable `CORREOS_ADMINISTRADORES` contiene un correo inválido, ENTONCES EL Sistema DEBERÁ fallar al arrancar con un error de configuración que no revele valores sensibles.
3. CUANDO se ejecuta la semilla, EL Sistema DEBERÁ crear o actualizar con rol `ADMINISTRADOR` a los usuarios cuyos correos figuren en la variable.
4. CUANDO un usuario inicia sesión con un correo que figura en la variable y su rol es `ESTUDIANTE`, EL Sistema DEBERÁ promoverlo a `ADMINISTRADOR` y registrar el cambio.
5. CUANDO un correo se quita de la variable, EL Sistema NO DEBERÁ degradar al usuario; la degradación solo se realiza desde el panel de administración.
6. EL Sistema DEBERÁ ofrecer en `(admin)/usuarios` un listado paginado de usuarios con búsqueda por correo, y las acciones de promover y degradar.
7. EL Sistema DEBERÁ permitir el acceso a la gestión de usuarios solo a administradores, verificando el rol en el middleware y en el servicio.
8. CUANDO un administrador promueve o degrada a un usuario, EL Sistema DEBERÁ pedir confirmación antes de aplicar el cambio.
9. SI un administrador intenta quitarse el rol a sí mismo, ENTONCES EL Sistema DEBERÁ rechazar la acción con un mensaje en español.
10. SI un administrador intenta degradar al último administrador, ENTONCES EL Sistema DEBERÁ rechazar la acción con un mensaje en español.
11. CUANDO cambia el rol de un usuario, EL Sistema DEBERÁ registrar quién hizo el cambio, a quién, el rol anterior, el rol nuevo y la fecha. Las promociones por la variable se registran sin administrador autor (origen sistema).
12. CUANDO cambia el rol de un usuario, EL Sistema DEBERÁ aplicar el nuevo rol en su siguiente petición, leyendo el rol desde la base de datos y no desde la cookie de sesión.
