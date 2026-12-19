-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Rol" AS ENUM ('ESTUDIANTE', 'ADMINISTRADOR');

-- CreateEnum
CREATE TYPE "TipoContenido" AS ENUM ('PREGUNTA', 'RESPUESTA', 'ARCHIVO');

-- CreateEnum
CREATE TYPE "EstadoReporte" AS ENUM ('PENDIENTE', 'RESUELTO');

-- CreateEnum
CREATE TYPE "DecisionReporte" AS ENUM ('ELIMINAR', 'EDITAR', 'MANTENER');

-- CreateTable
CREATE TABLE "usuarios" (
    "id" UUID NOT NULL,
    "correo" TEXT NOT NULL,
    "rol" "Rol" NOT NULL DEFAULT 'ESTUDIANTE',
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "codigos_acceso" (
    "id" UUID NOT NULL,
    "correo" TEXT NOT NULL,
    "hash_codigo" TEXT NOT NULL,
    "expira_en" TIMESTAMP(3) NOT NULL,
    "intentos" INTEGER NOT NULL DEFAULT 0,
    "usado_en" TIMESTAMP(3),
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "codigos_acceso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "limites_frecuencia" (
    "clave" TEXT NOT NULL,
    "inicio_ventana" TIMESTAMP(3) NOT NULL,
    "conteo" INTEGER NOT NULL,

    CONSTRAINT "limites_frecuencia_pkey" PRIMARY KEY ("clave")
);

-- CreateTable
CREATE TABLE "carreras" (
    "id" UUID NOT NULL,
    "nombre" TEXT NOT NULL,

    CONSTRAINT "carreras_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "semestres" (
    "id" UUID NOT NULL,
    "carrera_id" UUID NOT NULL,
    "numero" INTEGER NOT NULL,

    CONSTRAINT "semestres_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "materias" (
    "id" UUID NOT NULL,
    "semestre_id" UUID NOT NULL,
    "nombre" TEXT NOT NULL,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "eliminado_en" TIMESTAMP(3),

    CONSTRAINT "materias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "preguntas" (
    "id" UUID NOT NULL,
    "materia_id" UUID NOT NULL,
    "autor_id" UUID NOT NULL,
    "titulo" TEXT NOT NULL,
    "contenido" TEXT NOT NULL,
    "puntaje" INTEGER NOT NULL DEFAULT 0,
    -- Editado a mano: columna generada para búsqueda de texto completo en español.
    -- El título pesa más (A) que el contenido (B).
    "busqueda" tsvector GENERATED ALWAYS AS (
        setweight(to_tsvector('spanish'::regconfig, coalesce("titulo", '')), 'A') ||
        setweight(to_tsvector('spanish'::regconfig, coalesce("contenido", '')), 'B')
    ) STORED,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_edicion" TIMESTAMP(3),
    "eliminado_en" TIMESTAMP(3),

    CONSTRAINT "preguntas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "respuestas" (
    "id" UUID NOT NULL,
    "pregunta_id" UUID NOT NULL,
    "respuesta_padre_id" UUID,
    "autor_id" UUID NOT NULL,
    "contenido" TEXT NOT NULL,
    "puntaje" INTEGER NOT NULL DEFAULT 0,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_edicion" TIMESTAMP(3),
    "eliminado_en" TIMESTAMP(3),

    CONSTRAINT "respuestas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "archivos" (
    "id" UUID NOT NULL,
    "materia_id" UUID NOT NULL,
    "autor_id" UUID NOT NULL,
    "nombre_original" TEXT NOT NULL,
    "clave_s3" TEXT NOT NULL,
    "tipo_mime" TEXT NOT NULL,
    "tamano_bytes" INTEGER NOT NULL,
    "puntaje" INTEGER NOT NULL DEFAULT 0,
    -- Editado a mano: columna generada para búsqueda de texto completo en español.
    "busqueda" tsvector GENERATED ALWAYS AS (
        to_tsvector('spanish'::regconfig, coalesce("nombre_original", ''))
    ) STORED,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "eliminado_en" TIMESTAMP(3),

    CONSTRAINT "archivos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "votos" (
    "id" UUID NOT NULL,
    "usuario_id" UUID NOT NULL,
    "tipo_contenido" "TipoContenido" NOT NULL,
    "contenido_id" UUID NOT NULL,
    "valor" INTEGER NOT NULL,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "votos_pkey" PRIMARY KEY ("id"),
    -- Editado a mano: un voto solo puede ser +1 o -1.
    CONSTRAINT "votos_valor_check" CHECK ("valor" IN (-1, 1))
);

-- CreateTable
CREATE TABLE "reportes" (
    "id" UUID NOT NULL,
    "reportante_id" UUID NOT NULL,
    "tipo_contenido" "TipoContenido" NOT NULL,
    "contenido_id" UUID NOT NULL,
    "motivo" TEXT NOT NULL,
    "estado" "EstadoReporte" NOT NULL DEFAULT 'PENDIENTE',
    "decision" "DecisionReporte",
    "resuelto_por_id" UUID,
    "resuelto_en" TIMESTAMP(3),
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reportes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_correo_key" ON "usuarios"("correo");

-- CreateIndex
CREATE INDEX "codigos_acceso_correo_fecha_creacion_idx" ON "codigos_acceso"("correo", "fecha_creacion");

-- CreateIndex
CREATE UNIQUE INDEX "carreras_nombre_key" ON "carreras"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "semestres_carrera_id_numero_key" ON "semestres"("carrera_id", "numero");

-- CreateIndex
CREATE INDEX "materias_eliminado_en_idx" ON "materias"("eliminado_en");

-- CreateIndex
CREATE UNIQUE INDEX "materias_semestre_id_nombre_key" ON "materias"("semestre_id", "nombre");

-- CreateIndex
CREATE INDEX "preguntas_materia_id_fecha_creacion_idx" ON "preguntas"("materia_id", "fecha_creacion");

-- CreateIndex
CREATE INDEX "preguntas_puntaje_idx" ON "preguntas"("puntaje");

-- CreateIndex
CREATE INDEX "preguntas_fecha_creacion_idx" ON "preguntas"("fecha_creacion");

-- CreateIndex
CREATE INDEX "preguntas_busqueda_idx" ON "preguntas" USING GIN ("busqueda");

-- CreateIndex
CREATE INDEX "respuestas_pregunta_id_fecha_creacion_idx" ON "respuestas"("pregunta_id", "fecha_creacion");

-- CreateIndex
CREATE INDEX "respuestas_respuesta_padre_id_idx" ON "respuestas"("respuesta_padre_id");

-- CreateIndex
CREATE UNIQUE INDEX "archivos_clave_s3_key" ON "archivos"("clave_s3");

-- CreateIndex
CREATE INDEX "archivos_materia_id_fecha_creacion_idx" ON "archivos"("materia_id", "fecha_creacion");

-- CreateIndex
CREATE INDEX "archivos_puntaje_idx" ON "archivos"("puntaje");

-- CreateIndex
CREATE INDEX "archivos_fecha_creacion_idx" ON "archivos"("fecha_creacion");

-- CreateIndex
CREATE INDEX "archivos_busqueda_idx" ON "archivos" USING GIN ("busqueda");

-- CreateIndex
CREATE INDEX "votos_tipo_contenido_contenido_id_idx" ON "votos"("tipo_contenido", "contenido_id");

-- CreateIndex
CREATE UNIQUE INDEX "votos_usuario_id_tipo_contenido_contenido_id_key" ON "votos"("usuario_id", "tipo_contenido", "contenido_id");

-- CreateIndex
CREATE INDEX "reportes_estado_fecha_creacion_idx" ON "reportes"("estado", "fecha_creacion");

-- CreateIndex
CREATE UNIQUE INDEX "reportes_reportante_id_tipo_contenido_contenido_id_key" ON "reportes"("reportante_id", "tipo_contenido", "contenido_id");

-- AddForeignKey
ALTER TABLE "semestres" ADD CONSTRAINT "semestres_carrera_id_fkey" FOREIGN KEY ("carrera_id") REFERENCES "carreras"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "materias" ADD CONSTRAINT "materias_semestre_id_fkey" FOREIGN KEY ("semestre_id") REFERENCES "semestres"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "preguntas" ADD CONSTRAINT "preguntas_materia_id_fkey" FOREIGN KEY ("materia_id") REFERENCES "materias"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "preguntas" ADD CONSTRAINT "preguntas_autor_id_fkey" FOREIGN KEY ("autor_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "respuestas" ADD CONSTRAINT "respuestas_pregunta_id_fkey" FOREIGN KEY ("pregunta_id") REFERENCES "preguntas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "respuestas" ADD CONSTRAINT "respuestas_respuesta_padre_id_fkey" FOREIGN KEY ("respuesta_padre_id") REFERENCES "respuestas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "respuestas" ADD CONSTRAINT "respuestas_autor_id_fkey" FOREIGN KEY ("autor_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "archivos" ADD CONSTRAINT "archivos_materia_id_fkey" FOREIGN KEY ("materia_id") REFERENCES "materias"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "archivos" ADD CONSTRAINT "archivos_autor_id_fkey" FOREIGN KEY ("autor_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "votos" ADD CONSTRAINT "votos_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reportes" ADD CONSTRAINT "reportes_reportante_id_fkey" FOREIGN KEY ("reportante_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reportes" ADD CONSTRAINT "reportes_resuelto_por_id_fkey" FOREIGN KEY ("resuelto_por_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
