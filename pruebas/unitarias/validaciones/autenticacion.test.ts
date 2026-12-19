import { describe, expect, it } from "vitest";
import { esquemaCodigo, esquemaCorreo } from "@/validaciones/autenticacion";

describe("esquemaCorreo", () => {
  it("acepta un correo institucional y lo normaliza a minúsculas", () => {
    expect(esquemaCorreo.parse("  Ana.Perez@CorreoUnivalle.edu.co ")).toBe(
      "ana.perez@correounivalle.edu.co",
    );
  });

  it("rechaza correos de otros dominios", () => {
    const resultado = esquemaCorreo.safeParse("ana@gmail.com");
    expect(resultado.success).toBe(false);
    expect(resultado.error?.issues[0].message).toBe(
      "Solo se permiten correos institucionales @correounivalle.edu.co.",
    );
  });

  it("rechaza subdominios y dominios parecidos", () => {
    expect(esquemaCorreo.safeParse("ana@otro.correounivalle.edu.co").success).toBe(false);
    expect(esquemaCorreo.safeParse("ana@correounivalle.edu.co.evil.com").success).toBe(false);
  });

  it("rechaza textos que no son correos", () => {
    expect(esquemaCorreo.safeParse("correounivalle.edu.co").success).toBe(false);
  });
});

describe("esquemaCodigo", () => {
  it("acepta exactamente 6 dígitos", () => {
    expect(esquemaCodigo.parse(" 012345 ")).toBe("012345");
  });

  it.each(["12345", "1234567", "12a456", ""])("rechaza %j", (codigo) => {
    expect(esquemaCodigo.safeParse(codigo).success).toBe(false);
  });
});
