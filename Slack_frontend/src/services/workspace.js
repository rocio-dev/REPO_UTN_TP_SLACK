export async function traerLosEspaciosTrabajos() {
    const URL_API= import.meta.env.VITE_APP_URL_BACKEND

    const credencial_token= localStorage.getItem('credencial_token')
    const respuesta_http= await fetch(URL_API+ '/api/workspaces',
        {
            method:'GET',
            headers:{
                'Authorization': `bearer ${credencial_token}`
            },
        }
    )
    const respuesta_body= await respuesta_http.json()

        
        if(!respuesta_body.ok){
            throw new Error(respuesta_body.message)
        }

        return respuesta_body
}