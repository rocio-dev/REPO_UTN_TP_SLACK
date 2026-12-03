async function fetchWorkspaceApi(endpoint, options = {}) {
    const URL_API = import.meta.env.VITE_APP_URL_BACKEND;
    const credencial_token = localStorage.getItem('credencial_token');

    const respuesta_http = await fetch(`${URL_API}${endpoint}`, {
        ...options,
        headers: {
            'Authorization': `bearer ${credencial_token}`,
            ...options.headers,
        },
    });

    const respuesta_body = await respuesta_http.json();

    if (!respuesta_body.ok) {
        throw new Error(respuesta_body.message);
    }

    return respuesta_body;
}

export async function traerLosEspaciosTrabajos() {
    return fetchWorkspaceApi('/api/workspaces', { method: 'GET' });
}

export async function crearEspacioTrabajo({ nombre, descripcion }) {
    return fetchWorkspaceApi('/api/workspaces', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nombre, descripcion }),
    });
}

export async function traerEspacioTrabajoPorId(workspace_id) {
    return fetchWorkspaceApi(`/api/workspaces/${workspace_id}`, { method: 'GET' });
}

export async function traerMiembrosEspacioTrabajo(workspace_id) {
    return fetchWorkspaceApi(`/api/workspaces/${workspace_id}/members`, { method: 'GET' });
}

export async function eliminarEspacioTrabajo(workspace_id) {
    return fetchWorkspaceApi(`/api/workspaces/${workspace_id}`, { method: 'DELETE' });
}

export async function actualizarEspacioTrabajo(workspace_id, { nombre, descripcion }) {
    return fetchWorkspaceApi(`/api/workspaces/${workspace_id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nombre, descripcion }),
    });
}
