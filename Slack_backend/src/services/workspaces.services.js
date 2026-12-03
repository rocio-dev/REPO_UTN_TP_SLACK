/*
 * Capa de servicios de workspaces.
 * Contiene la lógica de negocio de los espacios de trabajo:
 * - listar espacios de trabajo de un usuario
 * - crear espacio de trabajo
 * - eliminar espacio de trabajo
 * - actualizar espacio de trabajo
 */

import workspace_repository from "../repository/Workspace.repository.js";
import member_repository from "../repository/Member.repository.js";
import ServerError from "../utils/error.utils.js";

/**
 * Obtiene los espacios de trabajo a los que pertenece un usuario.
 * Cada espacio de trabajo incluye su lista de miembros con nombre y rol.
 */
export async function obtenerEspaciosTrabajoUsuario(id_usuario) {
  if (!id_usuario) {
    throw new ServerError("El id del usuario es requerido", 400);
  }

  // Membresías del usuario con la info de cada espacio de trabajo (ya mapeado por el repository)
  const membresias = await workspace_repository.buscarTodoslosEspaciosTrabajos(id_usuario);

  // Agrupar workspaces únicos (una membresía por usuario, un registro por workspace al que pertenece)
  const workspacesUnicos = [];
  const idsVistos = new Set();

  for (const membresia of membresias) {
    const workspaceId = membresia.workspace_id;
    if (!workspaceId || idsVistos.has(workspaceId.toString())) continue;
    idsVistos.add(workspaceId.toString());
    workspacesUnicos.push({
      workspace_id: workspaceId,
      nombre: membresia.workspace_nombre,
      descripcion: membresia.workspace_descripcion,
      fecha_de_creacion: membresia.workspace_fecha_de_creacion
    });
  }

  // Para cada workspace, traer sus miembros con nombre y rol
  const workspacesConMiembros = [];
  for (const ws of workspacesUnicos) {
    const miembros = await member_repository.obtenerMiembrosPorEspacioTrabajo(ws.workspace_id);
    workspacesConMiembros.push({
      ...ws,
      miembros
    });
  }

  return {
    ok: true,
    status: 200,
    message: "Espacios de trabajo obtenidos exitosamente",
    data: {
      Workspaces: workspacesConMiembros
    }
  };
}

/**
 * Crea un nuevo espacio de trabajo y asigna al usuario creador como owner.
 */
export async function crearEspacioTrabajo({ nombre, descripcion, idUsuario }) {
  if (!nombre) {
    throw new ServerError("El nombre del espacio de trabajo es requerido", 400);
  }

  if (nombre.length > 30) {
    throw new ServerError("El nombre no puede exceder los 30 caracteres", 400);
  }

  if (descripcion && descripcion.length > 200) {
    throw new ServerError("La descripción no puede exceder los 200 caracteres", 400);
  }

  const espacioTrabajo = await workspace_repository.crearEspacioTrabajo(nombre, descripcion);

  const membresiaOwner = await member_repository.crearMiembro(
    idUsuario,
    espacioTrabajo._id,
    "owner"
  );

  return {
    ok: true,
    status: 201,
    message: "Espacio de trabajo creado exitosamente",
    data: {
      crearET: espacioTrabajo,
      membresia_owner: membresiaOwner
    }
  };
}

/**
 * Elimina un espacio de trabajo y todas sus membresías asociadas.
 */
export async function eliminarEspacioTrabajo(idEspacioTrabajo) {
  if (!idEspacioTrabajo) {
    throw new ServerError("El id del espacio de trabajo es requerido", 400);
  }

  const espacioTrabajo = await workspace_repository.EliminarEspacioTrabajoporId(idEspacioTrabajo);

  if (!espacioTrabajo) {
    throw new ServerError("No se encontro el espacio de trabajo", 404);
  }

  await member_repository.eliminarMiembroPorEspacioTrabajo(idEspacioTrabajo);

  return {
    ok: true,
    status: 200,
    message: "Se elimino el Espacio de trabajo correctamente"
  };
}

/**
 * Actualiza el nombre y/o descripción de un espacio de trabajo.
 */
export async function actualizarEspacioTrabajo(idEspacioTrabajo, { nombre, descripcion }) {
  if (!idEspacioTrabajo) {
    throw new ServerError("El id del espacio de trabajo es requerido", 400);
  }

  if (nombre === undefined && descripcion === undefined) {
    throw new ServerError("Se requiere al menos un campo para actualizar", 400);
  }

  if (nombre !== undefined && nombre.length > 30) {
    throw new ServerError("El nombre no puede exceder los 30 caracteres", 400);
  }

  if (descripcion !== undefined && descripcion.length > 200) {
    throw new ServerError("La descripción no puede exceder los 200 caracteres", 400);
  }

  const espacioTrabajo = await workspace_repository.actualizarEspacioTrabajo(
    idEspacioTrabajo,
    { nombre, descripcion }
  );

  if (!espacioTrabajo) {
    throw new ServerError("No se encontro el espacio de trabajo", 404);
  }

  return {
    ok: true,
    status: 200,
    message: "Se actualizo el espacio de trabajo",
    data: {
      espacioTrabajo
    }
  };
}

/**
 * Obtiene la lista de miembros activos de un espacio de trabajo.
 */
export async function obtenerMiembrosEspacioTrabajo(idEspacioTrabajo) {
  if (!idEspacioTrabajo) {
    throw new ServerError("El id del espacio de trabajo es requerido", 400);
  }

  const miembros = await member_repository.obtenerMiembrosPorEspacioTrabajo(idEspacioTrabajo);

  return {
    ok: true,
    status: 200,
    message: "Miembros obtenidos exitosamente",
    data: {
      members: miembros
    }
  };
}
