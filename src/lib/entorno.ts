import { z } from "zod";

// Único punto de acceso a las variables de entorno. Se valida al cargar el módulo.
const esquemaEntorno = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  S3_REGION: z.string().min(1),
  S3_BUCKET: z.string().min(1),
  // Duración de las URLs prefirmadas, en segundos (máximo 15 minutos).
  S3_URL_DURACION_SEGUNDOS: z.coerce.number().int().positive().max(900).default(300),
});

const resultado = esquemaEntorno.safeParse(process.env);

if (!resultado.success) {
  const variables = resultado.error.issues.map((problema) => problema.path.join(".")).join(", ");
  throw new Error(`Variables de entorno inválidas o ausentes: ${variables}`);
}

export const entorno = resultado.data;
