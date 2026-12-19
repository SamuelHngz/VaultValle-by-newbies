import type { Actor } from "@/tipos/sesion";

export const MENSAJE_SIN_PERMISO =
  "No tienes permiso para realizar esta acción. Si crees que es un error, contacta a un administrador.";

export function esAdministrador(actor: Actor | null | undefined): boolean {
  return actor?.rol === "ADMINISTRADOR";
}

// El autor puede editar su propio contenido.
export function puedeEditar(actor: Actor, autorId: string): boolean {
  return actor.id === autorId;
}

// El autor o un administrador pueden eliminar contenido.
export function puedeEliminar(actor: Actor, autorId: string): boolean {
  return actor.id === autorId || esAdministrador(actor);
}
