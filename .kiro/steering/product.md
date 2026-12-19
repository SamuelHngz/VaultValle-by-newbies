---
inclusion: always
---

# Producto

## Propósito

Foro académico para estudiantes de la Universidad del Valle. Permite compartir material de estudio y resolver dudas en un solo lugar, organizado por carrera, semestre y materia.

## Usuarios y roles

- **Estudiante:** se autentica con su correo institucional. Sube archivos, hace preguntas, responde, vota, busca, descarga y reporta contenido.
- **Administrador:** tiene los permisos del estudiante y además gestiona materias, usuarios, archivos y reportes.

## Acceso

- Solo pueden entrar usuarios con correo `@correounivalle.edu.co`.
- El inicio de sesión usa un código de seguridad enviado al correo, sin contraseña.
- Todo el contenido requiere sesión iniciada. No hay contenido público.

## Funcionalidades

1. **Materias:** organizadas como carrera → semestre → materia. Las crean y eliminan solo los administradores. Los estudiantes no pueden crearlas.
2. **Archivos:** cada estudiante sube archivos (PDF, imágenes, Word y Markdown) a la materia correspondiente. Todos los usuarios autenticados pueden verlos y descargarlos. Los administradores los revisan manualmente.
3. **Preguntas:** los estudiantes publican preguntas sobre una materia.
4. **Hilos de respuestas:** hay dos niveles. Las respuestas a la pregunta, y las respuestas a esas respuestas. No existe un tercer nivel.
5. **Votos de utilidad:** cada usuario puede dar un voto positivo o negativo por contenido, una sola vez. Un voto positivo en una respuesta la marca como "valiosa".
6. **Búsqueda y filtros:** búsqueda por texto y filtros por carrera, semestre, materia, fecha y más votados.
7. **Reportes:** cualquier usuario puede reportar contenido. Los administradores deciden si lo eliminan, lo editan o lo mantienen.

## Reglas de comportamiento

- Toda la interfaz, los mensajes y los correos están en español, con un tono claro y respetuoso.
- Los mensajes de error indican qué ocurrió y cómo corregirlo, sin mostrar detalles técnicos.
- Los permisos de administrador nunca se ofrecen en la interfaz a un estudiante.
- Una acción destructiva (eliminar materia, archivo o publicación) pide confirmación.
- Las materias eliminadas no deben dejar contenido huérfano. Define qué ocurre con sus archivos y preguntas antes de implementar el borrado.
- El contenido reportado sigue visible hasta que un administrador decida, salvo que se defina lo contrario.

## Fuera de alcance

Mensajes privados, notificaciones, inicio de sesión con contraseña, registro con correos externos, contenido público sin sesión y creación de materias por estudiantes. No los implementes sin una petición explícita.

## Criterios de calidad

- Un estudiante debe poder encontrar el material de su materia en pocos pasos, con filtros o búsqueda.
- La interfaz debe funcionar bien en móvil, porque los estudiantes la usarán desde el teléfono.
- Cada función nueva debe respetar los roles y las reglas anteriores.
