import { createContext, useCallback, useContext, useEffect } from "react";
import { Outlet, useParams } from "react-router";
import useRequest from "../hooks/useRequest";
import {
  traerEspacioTrabajoPorId,
  traerMiembrosEspacioTrabajo,
} from "../services/workspace";

const WorkspaceContext = createContext(null);

function getUserFromToken() {
  const token = localStorage.getItem("credencial_token");
  if (!token) return null;
  try {
    const payloadBase64 = token.split(".")[1];
    if (!payloadBase64) return null;
    const base64 = payloadBase64.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));
    if (!payload?.id) return null;
    return {
      id: payload.id,
      nombre: payload.nombre ?? "",
      email: payload.email ?? "",
    };
  } catch {
    return null;
  }
}

export function WorkspaceContextProvider() {
  const { workspace_id } = useParams();

  const {
    loading: workspaceLoading,
    response: workspaceResponse,
    error: workspaceError,
    sendRequest: sendWorkspaceRequest,
  } = useRequest();

  const {
    loading: membersLoading,
    response: membersResponse,
    error: membersError,
    sendRequest: sendMembersRequest,
  } = useRequest();

  const recargarWorkspace = useCallback(() => {
    if (!workspace_id) return;
    sendWorkspaceRequest(() => traerEspacioTrabajoPorId(workspace_id));
  }, [workspace_id]);

  const recargarMiembros = useCallback(() => {
    if (!workspace_id) return;
    sendMembersRequest(() => traerMiembrosEspacioTrabajo(workspace_id));
  }, [workspace_id]);

  useEffect(() => {
    recargarWorkspace();
    recargarMiembros();
  }, [recargarWorkspace, recargarMiembros]);

  const workspace = workspaceResponse?.data?.Workspace ?? null;
  const members = membersResponse?.data?.members ?? [];
  const tokenUser = getUserFromToken();
  const currentMember = members.find(
    (miembro) => String(miembro.usuario_id) === String(tokenUser?.id)
  );
  const currentUserRole = currentMember?.rol ?? null;
  const currentUser = currentMember
    ? {
        id: currentMember.usuario_id,
        nombre: currentMember.nombre,
        email: currentMember.email,
        rol: currentMember.rol,
      }
    : tokenUser;

  return (
    <WorkspaceContext.Provider
      value={{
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
        recargarMiembros,
      }}
    >
      <Outlet />
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspace debe usarse dentro de WorkspaceContextProvider");
  }
  return context;
}

export default WorkspaceContext;
