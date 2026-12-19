// Datos iniciales: carreras, semestres, materias de ejemplo y un administrador inicial.
// Es idempotente: se puede ejecutar varias veces sin duplicar datos.
// Uso: pnpm prisma db seed
import { config } from "dotenv";
import { bd } from "../src/lib/prisma";
import { entorno } from "../src/lib/entorno";
import { esquemaCorreo } from "../src/validaciones/autenticacion";

config({ path: ".env.local", quiet: true });

type CarreraSemilla = {
  nombre: string;
  semestres: number;
  materias: Record<number, string[]>;
};

const carreras: CarreraSemilla[] = [
  {
    nombre: "Ingeniería de Sistemas",
    semestres: 10,
    materias: {
      1: ["Cálculo I", "Introducción a la Programación", "Matemáticas Discretas I"],
      2: ["Cálculo II", "Fundamentos de Programación Orientada a Objetos", "Álgebra Lineal"],
      3: ["Estructuras de Datos", "Física I"],
    },
  },
  {
    nombre: "Tecnología en Desarrollo de Software",
    semestres: 6,
    materias: {
      1: ["Fundamentos de Programación", "Matemáticas Básicas"],
      2: ["Bases de Datos", "Programación Web"],
    },
  },
  {
    nombre: "Contaduría Pública",
    semestres: 10,
    materias: {
      1: ["Contabilidad I", "Matemáticas Fundamentales"],
    },
  },
];

async function principal() {
  const prisma = bd();

  for (const datos of carreras) {
    const carrera = await prisma.carrera.upsert({
      where: { nombre: datos.nombre },
      update: {},
      create: { nombre: datos.nombre },
    });

    for (let numero = 1; numero <= datos.semestres; numero++) {
      const semestre = await prisma.semestre.upsert({
        where: { carreraId_numero: { carreraId: carrera.id, numero } },
        update: {},
        create: { carreraId: carrera.id, numero },
      });

      for (const nombre of datos.materias[numero] ?? []) {
        await prisma.materia.upsert({
          where: { semestreId_nombre: { semestreId: semestre.id, nombre } },
          update: {},
          create: { semestreId: semestre.id, nombre },
        });
      }
    }
  }

  // Los administradores se asignan manualmente. La semilla promueve el correo de
  // CORREO_ADMIN_INICIAL, que debe ser institucional para poder iniciar sesión.
  const correoAdmin = entorno().CORREO_ADMIN_INICIAL;
  if (correoAdmin) {
    const correo = esquemaCorreo.parse(correoAdmin);
    await prisma.usuario.upsert({
      where: { correo },
      update: { rol: "ADMINISTRADOR" },
      create: { correo, rol: "ADMINISTRADOR" },
    });
    console.info(`Administrador inicial: ${correo}`);
  }

  console.info("Semilla aplicada.");
}

principal()
  .catch((error) => {
    console.error("No se pudo aplicar la semilla:", error);
    process.exitCode = 1;
  })
  .finally(() => bd().$disconnect());
