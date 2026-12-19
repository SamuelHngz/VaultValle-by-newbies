import { describe, expect, it } from "vitest";
import { compararHash, generarCodigo, hashearCodigo } from "@/lib/seguridad";

const SECRETO = "secreto-de-prueba-con-mas-de-32-caracteres";

describe("códigos de seguridad", () => {
  it("genera códigos de 6 dígitos", () => {
    for (let i = 0; i < 200; i++) {
      expect(generarCodigo()).toMatch(/^\d{6}$/);
    }
  });

  it("no guarda el código en claro y el hash es reproducible", () => {
    const hash = hashearCodigo("ana@correounivalle.edu.co", "123456", SECRETO);
    expect(hash).not.toContain("123456");
    expect(compararHash(hash, hashearCodigo("ana@correounivalle.edu.co", "123456", SECRETO))).toBe(
      true,
    );
  });

  it("el mismo código produce hashes distintos para correos distintos", () => {
    const a = hashearCodigo("ana@correounivalle.edu.co", "123456", SECRETO);
    const b = hashearCodigo("luis@correounivalle.edu.co", "123456", SECRETO);
    expect(compararHash(a, b)).toBe(false);
  });

  it("rechaza un código incorrecto", () => {
    const hash = hashearCodigo("ana@correounivalle.edu.co", "123456", SECRETO);
    expect(compararHash(hash, hashearCodigo("ana@correounivalle.edu.co", "654321", SECRETO))).toBe(
      false,
    );
  });
});
