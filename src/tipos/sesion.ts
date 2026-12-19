export type Rol = "ESTUDIANTE" | "ADMINISTRADOR";

// Usuario que realiza una operación. Siempre se obtiene en el servidor a partir de la sesión.
export type Actor = {
  id: string;
  rol: Rol;
};

// Resultado de una operación de servicio. Los errores llevan un mensaje listo para mostrar.
export type Resultado<T = undefined> =
  | { ok: true; datos: T }
  | { ok: false; error: string };
