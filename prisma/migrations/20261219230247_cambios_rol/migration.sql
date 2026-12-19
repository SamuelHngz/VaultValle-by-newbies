-- Editado a mano: se quitaron dos sentencias que Prisma generó por error,
-- `ALTER TABLE "archivos"|"preguntas" ALTER COLUMN "busqueda" DROP DEFAULT`.
-- Prisma interpreta la expresión de las columnas generadas tsvector como un valor
-- por defecto desconocido. Esas columnas, sus índices GIN y el CHECK de votos se
-- definen en 20261219140000_inicial y no deben cambiar.

-- CreateEnum
CREATE TYPE "OrigenCambioRol" AS ENUM ('PANEL', 'VARIABLE', 'SEMILLA');

-- CreateTable
CREATE TABLE "cambios_rol" (
    "id" UUID NOT NULL,
    "usuario_id" UUID NOT NULL,
    "autor_id" UUID,
    "rol_anterior" "Rol" NOT NULL,
    "rol_nuevo" "Rol" NOT NULL,
    "origen" "OrigenCambioRol" NOT NULL,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cambios_rol_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "cambios_rol_usuario_id_idx" ON "cambios_rol"("usuario_id");

-- CreateIndex
CREATE INDEX "cambios_rol_fecha_creacion_idx" ON "cambios_rol"("fecha_creacion");

-- AddForeignKey
ALTER TABLE "cambios_rol" ADD CONSTRAINT "cambios_rol_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cambios_rol" ADD CONSTRAINT "cambios_rol_autor_id_fkey" FOREIGN KEY ("autor_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
