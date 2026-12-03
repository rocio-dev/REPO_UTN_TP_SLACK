import React, { useEffect, useState } from "react";
import useForm from "../../hooks/useForm";
import { login } from "../../services/auth.services";
import useRequest from "../../hooks/useRequest";
import {useNavigate} from "react-router"
import "./LoginScreen.css"
import Modal from "../../Componentes/Modal/Modal";

function LoginScreen(){

    const initial_state= {email: '', password: ''}
    const {formState, handleChangeInput}= useForm(initial_state)
    const {loading,response,error, sendRequest}= useRequest()
    const navigate= useNavigate()
    const [modalOpen, setModalOpen] = useState(false)
    const [modalType, setModalType] = useState("info")
    const [modalTitle, setModalTitle] = useState("")
    const [modalMessage, setModalMessage] = useState("")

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
    
    useEffect(() => {
        if (error && !loading) {
            setModalTitle("Error")
            setModalMessage(error)
            setModalType("error")
            setModalOpen(true)
        }
        if (response && !loading) {
            setModalTitle("Éxito")
            setModalMessage("Inicio de sesión exitoso")
            setModalType("success")
            setModalOpen(true)
        }
    }, [response, error, loading])

    function handleModalClose(){
        setModalOpen(false)
    }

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
                        loading
                        ? <button type="submit" disabled={true} className="login-boton">Cargando...</button>
                        : <button type="submit" className="login-boton">Iniciar sesión</button>
                    }
                </form>

                <Modal
                    open={modalOpen}
                    onClose={handleModalClose}
                    title={modalTitle}
                    message={modalMessage}
                    type={modalType}
                />

                <p className="login-link">
                    ¿No tenés cuenta? <a href="/registrarse">Regístrate aquí</a>
                </p>
                <p className="login-link">
                    ¿No recibiste el correo de verificación? <a href="/resend-verificar-email">Reenviar correo</a>
                </p>
                <p className="login-link">
                    ¿Olvidaste tu contraseña? <a href="/forgot-password">Restablecerla aquí</a>
                </p>
            </div>
        </div>
    )
}

export default LoginScreen
