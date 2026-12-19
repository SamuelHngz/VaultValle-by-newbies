import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generado/prisma/client";
import { entorno } from "@/lib/entorno";

// Una sola instancia por proceso. En desarrollo se reutiliza entre recargas en caliente.
const globalParaPrisma = globalThis as unknown as { prisma?: PrismaClient };

// Cliente de base de datos. Se crea al primer uso para que `next build` no exija
// las variables de entorno. Solo la capa de servicios debe llamar a esta función.
export function bd(): PrismaClient {
  if (!globalParaPrisma.prisma) {
    const adaptador = new PrismaPg({ connectionString: entorno().DATABASE_URL });
    globalParaPrisma.prisma = new PrismaClient({ adapter: adaptador });
  }
  return globalParaPrisma.prisma;
}
