import { Outlet, Navigate } from "react-router"

export default function AuthMiddleware(){
    const credencial_token= localStorage.getItem('credencial_token')
        if(credencial_token){
            return <Outlet/>
        }
        else{
            return <Navigate to={'/login'}/>
        }
}

