import { z } from "zod";

export const DOMINIO_INSTITUCIONAL = "@correounivalle.edu.co";

// El dominio se compara sin distinguir mayúsculas: se normaliza a minúsculas antes de validar.
export const esquemaCorreo = z
  .string({ error: "Escribe tu correo institucional." })
  .trim()
  .toLowerCase()
  .pipe(
    z
      .email("Escribe un correo válido, por ejemplo nombre.apellido@correounivalle.edu.co.")
      .refine((correo) => correo.endsWith(DOMINIO_INSTITUCIONAL), {
        message: "Solo se permiten correos institucionales @correounivalle.edu.co.",
      }),
  );

export const esquemaCodigo = z
  .string({ error: "Escribe el código que llegó a tu correo." })
  .trim()
  .regex(/^\d{6}$/, "El código tiene 6 dígitos. Revisa tu correo e inténtalo de nuevo.");

export const esquemaSolicitarCodigo = z.object({ correo: esquemaCorreo });
export const esquemaVerificarCodigo = z.object({
  correo: esquemaCorreo,
  codigo: esquemaCodigo,
});
