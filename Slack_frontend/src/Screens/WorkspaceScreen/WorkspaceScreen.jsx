import { useEffect } from "react";
import { useWorkspace } from "../../context/WorkspaceContext";
import "./WorkspaceScreen.css";

function WorkspaceScreen() {
  const {
    workspaceLoading,
    workspaceResponse,
    workspaceError,
    membersLoading,
    membersResponse,
    membersError,
  } = useWorkspace();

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

  return <div className="workspace-screen"></div>;
}

export default WorkspaceScreen;
