import React, { useEffect, useState } from "react";
import useForm from "../../hooks/useForm";
import { login } from "../../services/auth.services";
import useRequest from "../../hooks/useRequest";
import {useNavigate} from "react-router"
import "./LoginScreen.css"

function LoginScreen(){

    const initial_state= {email: '', password: ''}
    const {formState, handleChangeInput}= useForm(initial_state)
    const {loading,response,error, sendRequest}= useRequest()
    const navigate= useNavigate()

    async function handleSubmit(event){
        event.preventDefault()
        sendRequest(
            async ()=> login(formState.email, formState.password)
        )
        console.log('Un usuario intenta logearse', formState)
    }
    useEffect(
        ()=>{
            if(response && response.data){
                localStorage.setItem('credencial_token', response.data.credencial_token)
                navigate('/')
            }
        },
        [response]
    )
    

    
    return(
        <div className="login-contenedor">
            <div className="login-tarjeta">
                <img src="/logo.svg" alt="Slack" className="logo" />
                <h1 className="login-titulo">
                    Inicia tu sesión
                </h1>
                <p className="login-subtitulo">
                    Pone tu email y contraseña de tu cuenta para iniciar sesión
                </p>

                <form onSubmit={handleSubmit} className="login-form">
                    <div className="login-campo">

                        <label htmlFor="email" className="login-label">Email</label>
                        <input type="email" id="email" name="email" value={formState.email} 
                        onChange={handleChangeInput} className="login-input"/>

                    </div>
                    <div className="login-campo">

                        <label htmlFor="password" className="login-label">Contraseña</label>
                        <input type="password" id="password" name="password" value={formState.password}
                        onChange={handleChangeInput} className="login-input"/>

                    </div>

                    {
                        error && !loading && <span className="login-mensaje-error">ERROR: {error} </span>
                    }
                    {
                        loading
                        ? <button type="submit" disabled={true} className="login-boton">Cargando...</button>
                        : <button type="submit" className="login-boton">Iniciar sesión</button>
                    }
                    {
                        response && !loading && <span className="login-mensaje-exito"> Inicio de sesion exitosa</span>
                    }
                </form>
                <p className="login-link">
                    ¿No tenés cuenta? <a href="/registrarse">Regístrate aquí</a>
                </p>
            </div>
        </div>
    )
    }

export default LoginScreen