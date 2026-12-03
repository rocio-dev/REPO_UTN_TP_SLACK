import {
  obtenerEspaciosTrabajoUsuario,
  crearEspacioTrabajo,
  eliminarEspacioTrabajo,
  actualizarEspacioTrabajo,
  obtenerMiembrosEspacioTrabajo
} from "../services/workspaces.services.js";

export async function obtener_espacios_trabajos(request, response) {
  const id_usuario = request.user.id;

  const resultado = await obtenerEspaciosTrabajoUsuario(id_usuario);

  return response.status(resultado.status).send(resultado);
}

export async function Crear_Espacio_Trabajo(request, response) {
  const { nombre, descripcion } = request.body;
  const idUsuario = request.user.id;

  const resultado = await crearEspacioTrabajo({ nombre, descripcion, idUsuario });

  return response.status(resultado.status).send(resultado);
}

export async function EliminarEspacioTrabajo(request, response) {
  const idEspacioTrabajo = request.workspace._id;

  const resultado = await eliminarEspacioTrabajo(idEspacioTrabajo);

  return response.status(resultado.status).send(resultado);
}

export async function actualizar_espacio_trabajo(request, response) {
  const { workspace_id } = request.params;
  const { nombre, descripcion } = request.body;

  const resultado = await actualizarEspacioTrabajo(workspace_id, { nombre, descripcion });

  return response.status(resultado.status).send(resultado);
}

export async function obtener_miembros_espacio_trabajo(request, response) {
  const { workspace_id } = request.params;

  const resultado = await obtenerMiembrosEspacioTrabajo(workspace_id);

  return response.status(resultado.status).send(resultado);
}
