import React, { useEffect, useState } from "react";
import useForm from "../../hooks/useForm";
import { solicitarResetContraseña } from "../../services/auth.services";
import useRequest from "../../hooks/useRequest";
import { useNavigate } from "react-router";
import Modal from "../../Componentes/Modal/Modal";
import "./OlvideContraseñaScreen.css";

function OlvideContraseñaScreen(){
    const initial_state= {email: ''}
    const {formState, handleChangeInput}= useForm(initial_state)
    const {loading, response, error, sendRequest}= useRequest()
    const navigate= useNavigate()
    const [modalOpen, setModalOpen] = useState(false)
    const [modalType, setModalType] = useState("info")
    const [modalTitle, setModalTitle] = useState("")
    const [modalMessage, setModalMessage] = useState("")

    const MENSAJE_AMBIGUO = "Si la cuenta existe y esta activa, recibiras un correo con el enlace para restablecer tu contraseña"

    async function handleSubmit(event){
        event.preventDefault()
        await sendRequest(
            async ()=> solicitarResetContraseña(formState.email)
        )
    }

    useEffect(() => {
        if (response && response.ok) {
            setModalTitle("Listo")
            setModalMessage(MENSAJE_AMBIGUO)
            setModalType("success")
            setModalOpen(true)
        }
        if (error && !loading) {
            setModalTitle("Error")
            setModalMessage(error)
            setModalType("error")
            setModalOpen(true)
        }
    }, [response, error, loading])

    function handleModalClose(){
        setModalOpen(false)
        if (modalType === "success") {
            navigate("/login")
        }
    }

    return(
        <div className="olvide-contrasena-contenedor">
            <div className="olvide-contrasena-tarjeta">
                <div className="olvide-contrasena-header">
                    <div className="olvide-contrasena-icono">🔑</div>
                    <h1 className="olvide-contrasena-titulo">
                        ¿Olvidaste tu contraseña?
                    </h1>
                    <p className="olvide-contrasena-subtitulo">
                        Ingresá tu email para recibir el link de restablecimiento
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="olvide-contrasena-form">
                    <div className="olvide-contrasena-campo">
                        <label htmlFor="email" className="olvide-contrasena-label">Email</label>
                        <div className="olvide-contrasena-input-wrapper">
                            <span className="olvide-contrasena-input-icon">@</span>
                            <input type="email" id="email" name="email" value={formState.email} 
                            onChange={handleChangeInput} className="olvide-contrasena-input" placeholder="tu@email.com"/>
                        </div>
                    </div>

                    <button type="submit" disabled={loading} className="olvide-contrasena-boton">
                        {loading ? "Enviando..." : "Enviar link de restablecimiento"}
                    </button>
                </form>

                <Modal
                    open={modalOpen}
                    onClose={handleModalClose}
                    title={modalTitle}
                    message={modalMessage}
                    type={modalType}
                />

                <p className="olvide-contrasena-link">
                    ¿Recordás tu contraseña? <a href="/login">Ingresá aquí</a>
                </p>
            </div>
        </div>
    )
}

export default OlvideContraseñaScreen
