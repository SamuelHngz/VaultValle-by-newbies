import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// La CLI de Prisma no lee .env.local por sí sola; la aplicación sí (Next.js).
config({ path: ".env.local", quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/semilla.ts",
  },
  datasource: {
    // Configuración de herramienta fuera de src/. Se lee directo para que
    // `prisma generate` funcione sin base de datos (por ejemplo, al instalar).
    url: process.env.DATABASE_URL,
    // Solo para `prisma migrate dev`. Con `prisma dev` debe apuntar a su servidor de
    // base sombra; si falta, Prisma la crea copiando template1 de la base principal.
    shadowDatabaseUrl: process.env.SHADOW_DATABASE_URL || undefined,
  },
});
