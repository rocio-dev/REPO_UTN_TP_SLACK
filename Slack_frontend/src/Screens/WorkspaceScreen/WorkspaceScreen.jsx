import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import WorkspaceChat from "../../Componentes/WorkspaceChat/WorkspaceChat";
import {
  DeleteWorkspaceModal,
  RenameWorkspaceModal,
} from "../../Componentes/WorkspaceModals/WorkspaceModals";
import { useWorkspace } from "../../context/WorkspaceContext";
import { avatarColor, getInitials } from "../../utils/avatar.utils";
import "./WorkspaceScreen.css";

function WorkspaceScreen() {
  const navigate = useNavigate();
  const {
    workspace_id,
    workspace,
    members,
    currentUser,
    currentUserRole,
    workspaceLoading,
    workspaceResponse,
    workspaceError,
    membersLoading,
    membersResponse,
    membersError,
    recargarWorkspace,
  } = useWorkspace();

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [renameModalOpen, setRenameModalOpen] = useState(false);
  const [membersDrawerOpen, setMembersDrawerOpen] = useState(false);

  useEffect(() => {
    console.log("Estado de carga y respuestas de APIs del workspace:", {
      workspace: {
        loading: workspaceLoading,
        response: workspaceResponse,
        error: workspaceError,
      },
      members: {
        loading: membersLoading,
        response: membersResponse,
        error: membersError,
      },
    });
  }, [
    workspaceLoading,
    workspaceResponse,
    workspaceError,
    membersLoading,
    membersResponse,
    membersError,
  ]);

  const handleDeleted = useCallback(() => {
    setDeleteModalOpen(false);
    navigate("/");
  }, [navigate]);

  const handleUpdated = useCallback(() => {
    setRenameModalOpen(false);
    recargarWorkspace();
  }, [recargarWorkspace]);

  const canDelete = currentUserRole === "owner";
  const canRename = currentUserRole === "owner" || currentUserRole === "admin";
  const showProfileRole =
    currentUser?.rol === "owner" || currentUser?.rol === "admin";

  return (
    <div className="workspace-screen">
      <header className="workspace-header">
        <div className="workspace-header-left">
          <button
            type="button"
            className="workspace-back-btn"
            onClick={() => navigate("/")}
            aria-label="Volver al inicio"
            title="Volver al inicio"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </button>

          <div className="workspace-header-info">
            <h1 className="workspace-header-title">
              {workspaceLoading
                ? "Cargando espacio de trabajo..."
                : workspace?.nombre ?? "Espacio de trabajo"}
            </h1>
            {workspace?.descripcion && (
              <p className="workspace-header-description">
                {workspace.descripcion}
              </p>
            )}
          </div>
        </div>

        <div className="workspace-header-actions">
          <button
            type="button"
            className="workspace-btn workspace-btn-members-toggle"
            onClick={() => setMembersDrawerOpen((prev) => !prev)}
            aria-label="Ver miembros y perfil"
            title="Ver miembros y perfil"
          >
            <svg
              className="workspace-btn-members-icon"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <span className="workspace-btn-members-count">{members.length}</span>
          </button>
          {(canRename || canDelete) && workspace && (
            <>
              {canRename && (
                <button
                  type="button"
                  className="workspace-btn workspace-btn-rename"
                  onClick={() => setRenameModalOpen(true)}
                  aria-label="Renombrar espacio"
                  title="Renombrar espacio"
                >
                  <span className="workspace-btn-label-desktop">Renombrar espacio</span>
                  <span className="workspace-btn-label-mobile">R</span>
                </button>
              )}
              {canDelete && (
                <button
                  type="button"
                  className="workspace-btn workspace-btn-delete"
                  onClick={() => setDeleteModalOpen(true)}
                  aria-label="Eliminar espacio"
                  title="Eliminar espacio"
                >
                  <span className="workspace-btn-label-desktop">Eliminar espacio</span>
                  <span className="workspace-btn-label-mobile">X</span>
                </button>
              )}
            </>
          )}
        </div>
      </header>

      <div className="workspace-body">
        {membersDrawerOpen && (
          <div
            className="workspace-sidebar-backdrop"
            onClick={() => setMembersDrawerOpen(false)}
          />
        )}

        <aside
          className={`workspace-sidebar ${
            membersDrawerOpen ? "workspace-sidebar--open" : ""
          }`}
        >
          <div className="workspace-sidebar-members">
            <div className="workspace-sidebar-header">
              <h2 className="workspace-sidebar-title">
                Miembros ({members.length})
              </h2>
              <button
                type="button"
                className="workspace-sidebar-close"
                onClick={() => setMembersDrawerOpen(false)}
                aria-label="Cerrar lista de miembros"
              >
                &times;
              </button>
            </div>

            {membersLoading && (
              <p className="workspace-sidebar-status">Cargando miembros...</p>
            )}

            {membersError && (
              <p className="workspace-sidebar-error">{membersError}</p>
            )}

            {!membersLoading && !membersError && (
              <ul className="workspace-member-list">
                {members.map((miembro) => {
                  const mostrarRol =
                    miembro.rol === "owner" || miembro.rol === "admin";

                  return (
                    <li
                      key={miembro.miembro_id}
                      className="workspace-member-item"
                    >
                      <div
                        className="workspace-member-avatar"
                        style={{ background: avatarColor(miembro.nombre) }}
                      >
                        {getInitials(miembro.nombre)}
                      </div>
                      <div className="workspace-member-info">
                        <span className="workspace-member-name">
                          {miembro.nombre}
                        </span>
                        {mostrarRol && (
                          <span className="workspace-member-role">
                            {miembro.rol}
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {currentUser && (
            <div className="workspace-profile">
              <div
                className="workspace-profile-avatar"
                style={{ background: avatarColor(currentUser.nombre) }}
              >
                {getInitials(currentUser.nombre)}
                <span className="workspace-profile-status-dot" />
              </div>
              <div className="workspace-profile-info">
                <div className="workspace-profile-top">
                  <span className="workspace-profile-name">
                    {currentUser.nombre || "Tu perfil"}
                  </span>
                  {showProfileRole && (
                    <span className="workspace-member-role">
                      {currentUser.rol}
                    </span>
                  )}
                </div>
                {currentUser.email && (
                  <span className="workspace-profile-email">
                    {currentUser.email}
                  </span>
                )}
              </div>
            </div>
          )}
        </aside>

        <main className="workspace-main">
          {workspaceError ? (
            <p className="workspace-main-error">{workspaceError}</p>
          ) : (
            <WorkspaceChat
              workspaceId={workspace_id}
              workspaceName={workspace?.nombre}
              members={members}
              currentUser={currentUser}
            />
          )}
        </main>
      </div>

      {deleteModalOpen && workspace && (
        <DeleteWorkspaceModal
          workspace={workspace}
          onClose={() => setDeleteModalOpen(false)}
          onDeleted={handleDeleted}
        />
      )}

      {renameModalOpen && workspace && (
        <RenameWorkspaceModal
          workspace={workspace}
          onClose={() => setRenameModalOpen(false)}
          onUpdated={handleUpdated}
        />
      )}
    </div>
  );
}

export default WorkspaceScreen;
