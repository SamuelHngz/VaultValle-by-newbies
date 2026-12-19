import { describe, expect, it } from "vitest";
import {
  crearTokenSesion,
  DURACION_SESION_SEGUNDOS,
  verificarTokenSesion,
} from "@/lib/tokenSesion";

const SECRETO = "secreto-de-prueba-con-mas-de-32-caracteres";
const actor = { id: "usuario-1", rol: "ESTUDIANTE" as const };

describe("token de sesión", () => {
  it("devuelve el actor cuando el token es válido", () => {
    const token = crearTokenSesion(actor, SECRETO);
    expect(verificarTokenSesion(token, SECRETO)).toEqual(actor);
  });

  it("rechaza un token firmado con otro secreto", () => {
    const token = crearTokenSesion(actor, SECRETO);
    expect(verificarTokenSesion(token, "otro-secreto-de-prueba-de-32-caracteres")).toBeNull();
  });

  it("rechaza un token con la carga alterada (por ejemplo, para subir de rol)", () => {
    const token = crearTokenSesion(actor, SECRETO);
    const [, firma] = token.split(".");
    const cargaFalsa = Buffer.from(
      JSON.stringify({ u: actor.id, r: "ADMINISTRADOR", exp: 9999999999 }),
    ).toString("base64url");
    expect(verificarTokenSesion(`${cargaFalsa}.${firma}`, SECRETO)).toBeNull();
  });

  it("rechaza un token vencido", () => {
    const creado = new Date("2026-12-01T00:00:00Z");
    const token = crearTokenSesion(actor, SECRETO, creado);
    const despues = new Date(creado.getTime() + DURACION_SESION_SEGUNDOS * 1000 + 1);
    expect(verificarTokenSesion(token, SECRETO, despues)).toBeNull();
  });

  it.each([undefined, "", "abc", "a.b.c"])("rechaza el valor %j", (token) => {
    expect(verificarTokenSesion(token, SECRETO)).toBeNull();
  });
});
