import { z } from "zod";

// Tamaño máximo permitido por archivo: 20 MB.
export const TAMANO_MAXIMO_MB = 20;
export const TAMANO_MAXIMO_BYTES = TAMANO_MAXIMO_MB * 1024 * 1024;

// Tipos MIME aceptados para cada extensión permitida.
export const TIPOS_PERMITIDOS = {
  pdf: ["application/pdf"],
  png: ["image/png"],
  jpg: ["image/jpeg"],
  jpeg: ["image/jpeg"],
  webp: ["image/webp"],
  doc: ["application/msword"],
  docx: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  // Los navegadores reportan Markdown de formas distintas.
  md: ["text/markdown", "text/x-markdown", "text/plain"],
} as const satisfies Record<string, readonly string[]>;

export type ExtensionPermitida = keyof typeof TIPOS_PERMITIDOS;

export const EXTENSIONES_PERMITIDAS = Object.keys(TIPOS_PERMITIDOS) as ExtensionPermitida[];

const MENSAJE_FORMATO =
  "El formato del archivo no está permitido. Sube un PDF, una imagen (PNG, JPG o WEBP), un documento de Word (.doc o .docx) o un archivo Markdown (.md).";

/** Devuelve la extensión en minúsculas, o null si el nombre no tiene una. */
export function obtenerExtension(nombre: string): string | null {
  const punto = nombre.lastIndexOf(".");
  if (punto <= 0 || punto === nombre.length - 1) return null;
  return nombre.slice(punto + 1).toLowerCase();
}

export function esExtensionPermitida(extension: string | null): extension is ExtensionPermitida {
  return extension !== null && Object.hasOwn(TIPOS_PERMITIDOS, extension);
}

/** Comprueba que el tipo MIME corresponda a la extensión del archivo. */
export function esTipoMimeValido(extension: ExtensionPermitida, tipoMime: string): boolean {
  const tipo = tipoMime.split(";")[0].trim().toLowerCase();
  return (TIPOS_PERMITIDOS[extension] as readonly string[]).includes(tipo);
}

export const esquemaNombreArchivo = z
  .string()
  .trim()
  .min(1, "El archivo debe tener un nombre.")
  .max(255, "El nombre del archivo es demasiado largo. Usa un nombre de máximo 255 caracteres.")
  .refine((nombre) => !/[\\/\u0000-\u001f]/.test(nombre), {
    message: "El nombre del archivo contiene caracteres no válidos. Cámbialo e inténtalo de nuevo.",
  });

/** Datos que el cliente envía para pedir una URL de subida. */
export const esquemaSolicitudSubida = z
  .object({
    materiaId: z.string().trim().min(1, "Selecciona la materia a la que pertenece el archivo."),
    nombreOriginal: esquemaNombreArchivo,
    tipoMime: z.string().trim().min(1, MENSAJE_FORMATO),
    tamanoBytes: z
      .number()
      .int("El tamaño del archivo no es válido.")
      .positive("El archivo está vacío. Elige un archivo con contenido.")
      .max(
        TAMANO_MAXIMO_BYTES,
        `El archivo supera el tamaño máximo de ${TAMANO_MAXIMO_MB} MB. Elige un archivo más pequeño.`,
      ),
  })
  .superRefine((datos, ctx) => {
    const extension = obtenerExtension(datos.nombreOriginal);
    if (!esExtensionPermitida(extension)) {
      ctx.addIssue({ code: "custom", path: ["nombreOriginal"], message: MENSAJE_FORMATO });
      return;
    }
    if (!esTipoMimeValido(extension, datos.tipoMime)) {
      ctx.addIssue({
        code: "custom",
        path: ["tipoMime"],
        message:
          "El tipo del archivo no coincide con su extensión. Verifica que el archivo no esté dañado o renombrado.",
      });
    }
  });

export type SolicitudSubida = z.infer<typeof esquemaSolicitudSubida>;
