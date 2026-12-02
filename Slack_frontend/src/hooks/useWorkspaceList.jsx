import useRequest from "./useRequest";
import { useEffect } from "react";
import {traerLosEspaciosTrabajos} from "../services/workspace.js"

function useWorkspaceList(){

    const { loading, error, response, sendRequest } = useRequest();

    function recargarEspaciosTrabajo() {
        sendRequest(() => traerLosEspaciosTrabajos());
    }

    useEffect(() => {
        recargarEspaciosTrabajo();
    }, []);

    return {
        workspaces_loading: loading,
        workspaces_error: error,
        workspaces_response: response,
        recargarEspaciosTrabajo
    }
}
export default useWorkspaceList