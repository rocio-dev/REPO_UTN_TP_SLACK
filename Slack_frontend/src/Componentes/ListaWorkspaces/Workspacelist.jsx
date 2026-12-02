import { Link } from "react-router";
import useWorkspaceList from "../../hooks/useWorkspaceList";

export default function Workspacelist(){

    const {
        workspaces_loading,
        workspaces_error,
        workspaces_response,
        recargarEspaciosTrabajo
    }= useWorkspaceList()

    const espacios = workspaces_response?.data?.Membresias ?? [];


    if (workspaces_loading) {
        return <p>Cargando...</p>;
    }

    else if (workspaces_error) {
        return (
            <div>
                <p style={{ color: "red" }}>ERROR: {workspaces_error}</p>
                <button onClick={recargarEspaciosTrabajo}>Recargar</button>
            </div>
        );
    } 
    
    else if (!workspaces_response) {
        return <button onClick={recargarEspaciosTrabajo}>Recargar</button>;
    } 
    
    else if (espacios.length === 0) {
        return (
            <div>
                <p>Todavía no tenés ningún espacio de trabajo</p>
                <button>Crear espacio de trabajo</button>
            </div>
        );
    } else {
        return (
            <div>
                {espacios.map((membresia) => (
                    <div key={membresia.member_id}>
                        <Link to={`/workspaces/${membresia.workspace_id}`}>
                            {membresia.workspace_nombre}
                        </Link>
                    </div>
                ))}
            </div>
        );
    }

}