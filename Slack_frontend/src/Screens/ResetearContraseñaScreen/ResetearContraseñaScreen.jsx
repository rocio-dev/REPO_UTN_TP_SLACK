import React, { useEffect, useState } from "react";
import useForm from "../../hooks/useForm";
import { resetearContraseña } from "../../services/auth.services";
import useRequest from "../../hooks/useRequest";
import { useNavigate, useSearchParams } from "react-router";
import Modal from "../../Componentes/Modal/Modal";
import "./ResetearContraseñaScreen.css";

function ResetearContraseñaScreen(){
    const [searchParams] = useSearchParams()
    const token_url = searchParams.get("resetear-token")

    const initial_state= {nuevaContraseña: '', confirmarContraseña: ''}
    const {formState, handleChangeInput}= useForm(initial_state)
    const {loading, response, error, sendRequest}= useRequest()
    const navigate= useNavigate()
    const [modalOpen, setModalOpen] = useState(false)
    const [modalType, setModalType] = useState("info")
    const [modalTitle, setModalTitle] = useState("")
    const [modalMessage, setModalMessage] = useState("")

    useEffect(() => {
        if (!token_url) {
            setModalTitle("Error")
            setModalMessage("No se recibio un token de restablecimiento valido")
            setModalType("error")
            setModalOpen(true)
        }
    }, [token_url])

    function camposValidos(){
        return formState.nuevaContraseña === formState.confirmarContraseña
    }

    async function handleSubmit(event){
        event.preventDefault()
        if (!token_url) return
        if (!formState.nuevaContraseña || !formState.confirmarContraseña) {
            setModalTitle("Error")
            setModalMessage("Completá ambos campos de contraseña")
            setModalType("error")
            setModalOpen(true)
            return
        }
        if (!camposValidos()) {
            setModalTitle("Error")
            setModalMessage("Las contraseñas no coinciden")
            setModalType("error")
            setModalOpen(true)
            return
        }
        await sendRequest(
            async ()=> resetearContraseña(token_url, formState.nuevaContraseña)
        )
    }

    useEffect(() => {
        if (response && response.ok) {
            setModalTitle("Exito")
            setModalMessage(response.message || "Contraseña restablecida exitosamente")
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
        <div className="resetear-contrasena-contenedor">
            <div className="resetear-contrasena-tarjeta">
                <div className="resetear-contrasena-header">
                    <div className="resetear-contrasena-icono">🔐</div>
                    <h1 className="resetear-contrasena-titulo">
                        Restablecer contraseña
                    </h1>
                    <p className="resetear-contrasena-subtitulo">
                        Elegí una nueva contraseña para tu cuenta
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="resetear-contrasena-form">
                    <div className="resetear-contrasena-campo">
                        <label htmlFor="nuevaContraseña" className="resetear-contrasena-label">Nueva contraseña</label>
                        <input type="password" id="nuevaContraseña" name="nuevaContraseña" value={formState.nuevaContraseña}
                        onChange={handleChangeInput} className="resetear-contrasena-input" placeholder="••••••••"/>
                    </div>

                    <div className="resetear-contrasena-campo">
                        <label htmlFor="confirmarContraseña" className="resetear-contrasena-label">Confirmar contraseña</label>
                        <input type="password" id="confirmarContraseña" name="confirmarContraseña" value={formState.confirmarContraseña}
                        onChange={handleChangeInput} className="resetear-contrasena-input" placeholder="••••••••"/>
                    </div>

                    <button type="submit" disabled={loading || !token_url} className="resetear-contrasena-boton">
                        {loading ? "Restableciendo..." : "Restablecer contraseña"}
                    </button>
                </form>

                <Modal
                    open={modalOpen}
                    onClose={handleModalClose}
                    title={modalTitle}
                    message={modalMessage}
                    type={modalType}
                />

                <p className="resetear-contrasena-link">
                    ¿Recordás tu contraseña? <a href="/login">Ingresá aquí</a>
                </p>
            </div>
        </div>
    )
}

export default ResetearContraseñaScreen
