import { cookies } from "next/headers";
import { entorno } from "@/lib/entorno";
import {
  crearTokenSesion,
  DURACION_SESION_SEGUNDOS,
  NOMBRE_COOKIE_SESION,
  verificarTokenSesion,
} from "@/lib/tokenSesion";
import type { Actor } from "@/tipos/sesion";

const NOMBRE_COOKIE_CORREO = "correo_ingreso";

const opcionesBase = () => ({
  httpOnly: true,
  secure: entorno().NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
});

export async function establecerSesion(actor: Actor) {
  const almacen = await cookies();
  almacen.set(NOMBRE_COOKIE_SESION, crearTokenSesion(actor, entorno().SECRETO_SESION), {
    ...opcionesBase(),
    maxAge: DURACION_SESION_SEGUNDOS,
  });
}

// Lee la cookie y valida la firma. No consulta la base de datos.
export async function leerSesion(): Promise<Actor | null> {
  const almacen = await cookies();
  return verificarTokenSesion(
    almacen.get(NOMBRE_COOKIE_SESION)?.value,
    entorno().SECRETO_SESION,
  );
}

export async function eliminarSesion() {
  const almacen = await cookies();
  almacen.delete(NOMBRE_COOKIE_SESION);
}

// Guarda el correo entre la pantalla de ingreso y la de verificación, sin ponerlo en la URL.
export async function guardarCorreoPendiente(correo: string) {
  const almacen = await cookies();
  almacen.set(NOMBRE_COOKIE_CORREO, correo, { ...opcionesBase(), maxAge: 60 * 10 });
}

export async function leerCorreoPendiente(): Promise<string | undefined> {
  const almacen = await cookies();
  return almacen.get(NOMBRE_COOKIE_CORREO)?.value;
}

export async function eliminarCorreoPendiente() {
  const almacen = await cookies();
  almacen.delete(NOMBRE_COOKIE_CORREO);
}
