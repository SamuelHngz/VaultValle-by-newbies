import { z } from "zod";
import { DOMINIO_INSTITUCIONAL } from "@/validaciones/autenticacion";

// Lista de correos separada por comas. Cada correo se normaliza a minúsculas
// y debe ser institucional. Vacía o ausente equivale a una lista vacía.
const esquemaListaCorreosAdmin = z
  .string()
  .optional()
  .transform((valor) =>
    (valor ?? "")
      .split(",")
      .map((correo) => correo.trim().toLowerCase())
      .filter(Boolean),
  )
  .pipe(
    z.array(
      z.email("CORREOS_ADMINISTRADORES contiene un correo no válido").refine(
        (correo) => correo.endsWith(DOMINIO_INSTITUCIONAL),
        `CORREOS_ADMINISTRADORES solo admite correos ${DOMINIO_INSTITUCIONAL}`,
      ),
    ),
  );

// Único punto de acceso a las variables de entorno. Ningún otro archivo debe leer process.env.
const esquemaEntorno = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    DATABASE_URL: z.url("DATABASE_URL debe ser una URL de PostgreSQL"),
    SECRETO_SESION: z.string().min(32, "SECRETO_SESION debe tener al menos 32 caracteres"),

    // Amazon SES (códigos de acceso).
    AWS_REGION: z.string().min(1).default("us-east-1"),
    CORREO_REMITENTE: z.email("CORREO_REMITENTE debe ser un correo verificado en SES"),
    // "consola" solo sirve para desarrollo local sin SES. Nunca se permite en producción.
    ENVIO_CORREO: z.enum(["ses", "consola"]).default("ses"),

    // Amazon S3 (bucket privado para los archivos).
    S3_REGION: z.string().min(1),
    S3_BUCKET: z.string().min(1),
    // Duración de las URLs prefirmadas, en segundos (máximo 15 minutos).
    S3_URL_DURACION_SEGUNDOS: z.coerce.number().int().positive().max(900).default(300),

    // Administradores. La lista solo promueve; nunca degrada (ver design.md).
    CORREOS_ADMINISTRADORES: esquemaListaCorreosAdmin,
  })
  .refine((e) => !(e.NODE_ENV === "production" && e.ENVIO_CORREO === "consola"), {
    message: "ENVIO_CORREO=consola no está permitido en producción",
    path: ["ENVIO_CORREO"],
  });

export type Entorno = z.infer<typeof esquemaEntorno>;

let entornoValidado: Entorno | undefined;

// La validación es perezosa para que `next build` no falle cuando las variables
// solo existen en tiempo de ejecución (por ejemplo, en Amplify).
export function entorno(): Entorno {
  if (!entornoValidado) {
    const resultado = esquemaEntorno.safeParse(process.env);
    if (!resultado.success) {
      const campos = resultado.error.issues
        .map((p) => `${p.path.join(".")}: ${p.message}`)
        .join("; ");
      throw new Error(`Variables de entorno inválidas o ausentes. ${campos}`);
    }
    entornoValidado = resultado.data;
  }
  return entornoValidado;
}
