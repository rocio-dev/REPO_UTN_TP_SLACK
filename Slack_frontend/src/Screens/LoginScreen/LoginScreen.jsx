import React, { useEffect, useState } from "react";
import useForm from "../../hooks/useForm";
import { login } from "../../services/auth.services";
import useRequest from "../../hooks/useRequest";
import {useNavigate} from "react-router"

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
        <div>
            <h1>
                Inicia tu sesión
            </h1>
            <p>
                Pone tu email y contraseña de tu cuenta para iniciar sesión
            </p>

            <form onSubmit={handleSubmit}>
                <div>

                    <label htmlFor="email">Email</label>
                    <input type="email" id="email" name="email" value={formState.email} 
                    onChange={handleChangeInput}/>

                </div>
                <div>

                    <label htmlFor="password">Contraseña</label>
                    <input type="password" id="password" name="password" value={formState.password}
                    onChange={handleChangeInput}/>

                </div>

                {
                    error && !loading && <span style={{color:'red'}}>ERROR: {error} </span>
                }
                {
                    loading
                    ? <button type="submit" disabled={true}>Cargando...</button>
                    : <button type="submit">Iniciar sesión</button>
                }
                {
                    response && !loading && <span style={{color:'greenyellow'}}> Inicio de sesion exitosa</span>
                }
            </form>
        </div>
    )
    }

export default LoginScreen