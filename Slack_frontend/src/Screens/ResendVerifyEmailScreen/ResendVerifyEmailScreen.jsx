import React, { useEffect, useState } from "react";
import useForm from "../../hooks/useForm";
import { resendVerificarEmail } from "../../services/auth.services";
import useRequest from "../../hooks/useRequest";
import { useNavigate } from "react-router";
import Modal from "../../Componentes/Modal/Modal";
import "./ResendVerifyEmailScreen.css";

function ResendVerifyEmailScreen(){
    const initial_state= {email: ''}
    const {formState, handleChangeInput}= useForm(initial_state)
    const {loading, response, error, sendRequest}= useRequest()
    const navigate= useNavigate()
    const [modalOpen, setModalOpen] = useState(false)
    const [modalType, setModalType] = useState("info")
    const [modalTitle, setModalTitle] = useState("")
    const [modalMessage, setModalMessage] = useState("")

    const MENSAJE_AMBIGUO = "Se enviara un mail con los pasos para verificar en caso de que esta cuenta exista"

    async function handleSubmit(event){
        event.preventDefault()
        await sendRequest(
            async ()=> resendVerificarEmail(formState.email)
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
            setModalTitle("Listo")
            setModalMessage(MENSAJE_AMBIGUO)
            setModalType("success")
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
        <div className="resend-verify-contenedor">
            <div className="resend-verify-tarjeta">
                <div className="resend-verify-header">
                    <div className="resend-verify-icono">✉️</div>
                    <h1 className="resend-verify-titulo">
                        Reenviar correo de verificación
                    </h1>
                    <p className="resend-verify-subtitulo">
                        Ingresá tu email para reenviar el link de verificación
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="resend-verify-form">
                    <div className="resend-verify-campo">
                        <label htmlFor="email" className="resend-verify-label">Email</label>
                        <div className="resend-verify-input-wrapper">
                            <span className="resend-verify-input-icon">@</span>
                            <input type="email" id="email" name="email" value={formState.email} 
                            onChange={handleChangeInput} className="resend-verify-input" placeholder="tu@email.com"/>
                        </div>
                    </div>

                    <button type="submit" disabled={loading} className="resend-verify-boton">
                        {loading ? "Reenviando..." : "Reenviar correo"}
                    </button>
                </form>

                <Modal
                    open={modalOpen}
                    onClose={handleModalClose}
                    title={modalTitle}
                    message={modalMessage}
                    type={modalType}
                />

                <p className="resend-verify-link">
                    ¿Ya tenés cuenta verificada? <a href="/login">Ingresá aquí</a>
                </p>
            </div>
        </div>
    )
}

export default ResendVerifyEmailScreen
