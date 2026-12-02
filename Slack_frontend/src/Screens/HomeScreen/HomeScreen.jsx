import React, { useEffect } from "react";
import useRequest from "../../hooks/useRequest";
import { traerLosEspaciosTrabajos } from "../../services/workspace";

function HomeScreen(){

    const {loading,error,response, sendRequest}= useRequest()

    useEffect(
        ()=>{
            sendRequest(
                ()=> traerLosEspaciosTrabajos()
            )
        },
        []
    )

    let content= null
    if(loading){
        content= <p>Cargando...</p>
    }

    else if(error){
        content =<p style= {{color: 'red'}}>ERROR:{error}</p>
    }

    else if (!response) {
        content= <button>Recargar</button>
    }

    else if(response.data.workspaces.leght===0){
        content= <p>Todavia no tenes espacio de trabajo</p> <button>Crear Espacio de Trabajo</button>
    }

    else{
    }
    return(

        <div>
            <h1>
                Bienvenido a Slack
            </h1>
        </div>
    )
}

export default HomeScreen