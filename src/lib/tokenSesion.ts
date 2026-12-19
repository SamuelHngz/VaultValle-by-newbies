import { createHmac, timingSafeEqual } from "node:crypto";
import type { Actor, Rol } from "@/tipos/sesion";

export const NOMBRE_COOKIE_SESION = "sesion_foro";
export const DURACION_SESION_SEGUNDOS = 60 * 60 * 24 * 7; // 7 días

type CargaSesion = { u: string; r: Rol; exp: number };

function firmar(datos: string, secreto: string): string {
  return createHmac("sha256", secreto).update(datos).digest("base64url");
}

// Token con formato `carga.firma`, ambos en base64url. La firma es HMAC-SHA256.
export function crearTokenSesion(
  actor: Actor,
  secreto: string,
  ahora: Date = new Date(),
): string {
  const carga: CargaSesion = {
    u: actor.id,
    r: actor.rol,
    exp: Math.floor(ahora.getTime() / 1000) + DURACION_SESION_SEGUNDOS,
  };
  const datos = Buffer.from(JSON.stringify(carga)).toString("base64url");
  return `${datos}.${firmar(datos, secreto)}`;
}

// Devuelve el actor si la firma es válida y el token no ha vencido. En otro caso, null.
export function verificarTokenSesion(
  token: string | undefined,
  secreto: string,
  ahora: Date = new Date(),
): Actor | null {
  if (!token) return null;
  const partes = token.split(".");
  if (partes.length !== 2) return null;
  const [datos, firma] = partes;

  const esperada = Buffer.from(firmar(datos, secreto));
  const recibida = Buffer.from(firma);
  if (esperada.length !== recibida.length || !timingSafeEqual(esperada, recibida)) {
    return null;
  }

  try {
    const carga = JSON.parse(Buffer.from(datos, "base64url").toString()) as CargaSesion;
    if (typeof carga.u !== "string" || typeof carga.exp !== "number") return null;
    if (carga.r !== "ESTUDIANTE" && carga.r !== "ADMINISTRADOR") return null;
    if (carga.exp * 1000 <= ahora.getTime()) return null;
    return { id: carga.u, rol: carga.r };
  } catch {
    return null;
  }
}
