export async function traerLosEspaciosTrabajos() {
    const credencial_token= localStorage.getItem('credencial_token')
    const respuesta_http= await fetch('http://localhost:8080/api/workspaces',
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