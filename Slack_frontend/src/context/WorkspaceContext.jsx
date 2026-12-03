import { createContext, useContext, useEffect } from "react";
import { Outlet, useParams } from "react-router";
import useRequest from "../hooks/useRequest";
import {
  traerEspacioTrabajoPorId,
  traerMiembrosEspacioTrabajo,
} from "../services/workspace";

const WorkspaceContext = createContext(null);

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

  useEffect(() => {
    if (!workspace_id) return;
    sendWorkspaceRequest(() => traerEspacioTrabajoPorId(workspace_id));
    sendMembersRequest(() => traerMiembrosEspacioTrabajo(workspace_id));
  }, [workspace_id]);

  const workspace = workspaceResponse?.data?.Workspace ?? null;
  const members = membersResponse?.data?.members ?? [];

  return (
    <WorkspaceContext.Provider
      value={{
        workspace_id,
        workspace,
        members,
        workspaceLoading,
        workspaceResponse,
        workspaceError,
        membersLoading,
        membersResponse,
        membersError,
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
