import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

// Genera un código numérico de 6 dígitos con un generador criptográfico.
export function generarCodigo(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

// Guarda solo el HMAC del código. El correo forma parte del mensaje para que
// el mismo código no produzca el mismo hash en dos cuentas.
export function hashearCodigo(correo: string, codigo: string, secreto: string): string {
  return createHmac("sha256", secreto).update(`${correo}:${codigo}`).digest("hex");
}

// Comparación en tiempo constante para no filtrar información por tiempos de respuesta.
export function compararHash(a: string, b: string): boolean {
  const bufferA = Buffer.from(a, "hex");
  const bufferB = Buffer.from(b, "hex");
  return bufferA.length === bufferB.length && timingSafeEqual(bufferA, bufferB);
}
