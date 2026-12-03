import { useNavigate } from "react-router";
import useWorkspaceList from "../../hooks/useWorkspaceList";
import WorkspaceItem from "./WorkspaceItem";
import "./Workspacelist.css";

export default function Workspacelist() {
  const navigate = useNavigate();

  const {
    workspaces_loading,
    workspaces_error,
    workspaces_response,
    recargarEspaciosTrabajo
  } = useWorkspaceList();

  const workspaces = workspaces_response?.data?.Workspaces ?? [];

  if (workspaces_loading) {
    return (
      <div className="workspace-list-loading">
        Cargando espacios de trabajo...
      </div>
    );
  }

  if (workspaces_error) {
    return (
      <div className="workspace-list-error">
        <p className="workspace-list-error-text">ERROR: {workspaces_error}</p>
        <button onClick={recargarEspaciosTrabajo} className="workspace-list-reload-btn">
          Recargar
        </button>
      </div>
    );
  }

  if (!workspaces_response) {
    return (
      <div className="workspace-list-error">
        <button onClick={recargarEspaciosTrabajo} className="workspace-list-reload-btn">
          Recargar
        </button>
      </div>
    );
  }

  return (
    <div className="workspace-list-card">
      <div className="workspace-list-header">
        <div className="workspace-list-header-top">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7"></rect>
            <rect x="14" y="3" width="7" height="7"></rect>
            <rect x="3" y="14" width="7" height="7"></rect>
            <rect x="14" y="14" width="7" height="7"></rect>
          </svg>
          <span className="workspace-list-header-title">Espacios de trabajo</span>
        </div>
        <p className="workspace-list-header-subtitle">Lista para comenzar</p>
      </div>

      <div className="workspace-list-body">
        {workspaces.length === 0 ? (
          <div className="workspace-list-empty">
            <p className="workspace-list-empty-text">Todavía no tenés ningún espacio de trabajo</p>
            <button
              onClick={() => navigate("/crear-ET")}
              className="workspace-list-create-primary"
            >
              Crear un nuevo espacio de trabajo
            </button>
          </div>
        ) : (
          workspaces.map((espacio) => (
            <WorkspaceItem key={espacio.workspace_id} espacio={espacio} />
          ))
        )}
      </div>

      {workspaces.length > 0 && (
        <div className="workspace-list-footer">
          <button
            onClick={() => navigate("/crear-ET")}
            className="workspace-list-create-link"
          >
            Crear un nuevo espacio de trabajo
          </button>
        </div>
      )}
    </div>
  );
}
