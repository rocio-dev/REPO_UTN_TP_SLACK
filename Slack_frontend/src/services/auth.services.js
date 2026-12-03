/* 
Aca va a estar la interaccion con nuestra API
*/

export async function login(email, password) {

    const URL_API= import.meta.env.VITE_APP_URL_BACKEND

        const respuesta_http= await fetch(URL_API +'/api/auth/login',
            {
                method: 'POST',
                headers:{
                    'Content-Type': "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    contraseña: password
                })
            }
        )
        const respuesta_body= await respuesta_http.json()

        
        if(!respuesta_body.ok){
            throw new Error(respuesta_body.message)
        }

        return respuesta_body

}

export async function registro(name, email, password) {
    const URL_API= import.meta.env.VITE_APP_URL_BACKEND
    const respuesta_http= await fetch(URL_API +'/api/auth/registro',
        {
            method:'POST',
            headers:{
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nombre:name,
                email:email,
                contraseña:password
            })
        }
    )
    const respuesta_body= await respuesta_http.json()

        
        if(!respuesta_body.ok){
            throw new Error(respuesta_body.message)
        }

        return respuesta_body
}

export async function verificarEmail(token) {
    const URL_API= import.meta.env.VITE_APP_URL_BACKEND
    const respuesta_http= await fetch(`${URL_API}/api/auth/verifica_email/${token}`,
        {
            method: 'GET',
            headers:{
                'Content-Type': "application/json"
            }
        }
    )
    const respuesta_body= await respuesta_http.json()

    if(!respuesta_body.ok){
        throw new Error(respuesta_body.message)
    }

    return respuesta_body
}

export async function resendVerificarEmail(email) {
    const URL_API= import.meta.env.VITE_APP_URL_BACKEND
    const respuesta_http= await fetch(`${URL_API}/api/auth/verifica-email/${email}/resend`,
        {
            method: 'GET',
            headers:{
                'Content-Type': "application/json"
            }
        }
    )
    const respuesta_body= await respuesta_http.json()

    if(!respuesta_body.ok){
        throw new Error(respuesta_body.message)
    }

    return respuesta_body
}

export async function solicitarResetContraseña(email) {
    const URL_API= import.meta.env.VITE_APP_URL_BACKEND
    const respuesta_http= await fetch(`${URL_API}/api/auth/forgot-password`,
        {
            method: 'POST',
            headers:{
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: email
            })
        }
    )
    const respuesta_body= await respuesta_http.json()

    if(!respuesta_body.ok){
        throw new Error(respuesta_body.message)
    }

    return respuesta_body
}

export async function resetearContraseña(token, nuevaContraseña) {
    const URL_API= import.meta.env.VITE_APP_URL_BACKEND
    const respuesta_http= await fetch(`${URL_API}/api/auth/reset-password`,
        {
            method: 'POST',
            headers:{
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                token: token,
                nuevaContraseña: nuevaContraseña
            })
        }
    )
    const respuesta_body= await respuesta_http.json()

    if(!respuesta_body.ok){
        throw new Error(respuesta_body.message)
    }

    return respuesta_body
}
