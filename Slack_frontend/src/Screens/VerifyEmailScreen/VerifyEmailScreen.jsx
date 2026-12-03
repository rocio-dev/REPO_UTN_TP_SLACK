import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router";
import { verificarEmail, resendVerificarEmail } from "../../services/auth.services";
import useRequest from "../../hooks/useRequest";
import Modal from "../../Componentes/Modal/Modal";
import "./VerifyEmailScreen.css";

function VerifyEmailScreen(){
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token_email_verificado');
    const {loading, response, error, sendRequest}= useRequest();
    const navigate= useNavigate();
    const [modalOpen, setModalOpen] = useState(false);
    const [modalType, setModalType] = useState("info");
    const [modalTitle, setModalTitle] = useState("");
    const [modalMessage, setModalMessage] = useState("");
    const [resendLoading, setResendLoading] = useState(false);

    const emailDelToken = token ? (() => {
        try { return JSON.parse(atob(token.split('.')[1])).email; } catch { return null; }
    })() : null;

    useEffect(
        ()=>{
            async function verificar(){
                if(!token){
                    return;
                }
                await sendRequest(
                    async ()=> verificarEmail(token)
                );
            }
            verificar();
        },
        [token]
    );

    useEffect(() => {
        if (response && response.ok) {
            setModalTitle("Cuenta verificada")
            setModalMessage("Tu correo se verificó correctamente.")
            setModalType("success")
            setModalOpen(true)
        }
        if (error && !loading) {
            const yaVerificado = String(error).toLowerCase().includes("verificado")
            if (yaVerificado) {
                navigate("/login")
                return
            }
            setModalTitle("Error")
            setModalMessage(error)
            setModalType("error")
            setModalOpen(true)
        }
    }, [response, error, loading, navigate])

    function handleModalClose(){
        setModalOpen(false)
        if (modalType === "success") {
            navigate("/login")
        }
    }

    async function handleReenviar() {
        if (!emailDelToken) return
        setResendLoading(true)
        try {
            await resendVerificarEmail(emailDelToken)
            setModalTitle("Correo reenviado")
            setModalMessage("Te enviamos un nuevo enlace de verificación a tu correo.")
            setModalType("info")
            setModalOpen(true)
        } catch (err) {
            setModalTitle("Error")
            setModalMessage(err.message || "No se pudo reenviar el correo de verificación.")
            setModalType("error")
            setModalOpen(true)
        } finally {
            setResendLoading(false)
        }
    }

    return(
        <div className="verify-email-contenedor">
            <div className="verify-email-tarjeta">
                <img src="/logo.svg" alt="Slack" className="logo" />
                <h1 className="verify-email-titulo">
                    Verificar cuenta
                </h1>
                { loading &&
                    <>
                        <p className="verify-email-mensaje">
                            Verificando tu correo electrónico, un momento...
                        </p>
                        <button type="button" disabled={true} className="verify-email-boton">
                            Cargando...
                        </button>
                    </>
                }
                { !loading && !response && !error && !token &&
                    <>
                        <p className="verify-email-mensaje">
                            No se recibió un token de verificación.
                        </p>
                        <p className="verify-email-link">
                            ¿Ya tenés cuenta? <a href="/login">Ingresá aquí</a>
                        </p>
                    </>
                }

                {/* Botón para reenviar el correo de verificación */}
                {!loading && !response && emailDelToken && (
                    <button type="button" onClick={handleReenviar} disabled={resendLoading} className="verify-email-boton-reenviar">
                        {resendLoading ? "Reenviando..." : "Reenviar correo de verificación"}
                    </button>
                )}

                {/* Modal (alerta) dentro de la tarjeta */}
                {modalOpen && (
                    <Modal
                        open={modalOpen}
                        onClose={handleModalClose}
                        title={modalTitle}
                        message={modalMessage}
                        type={modalType}
                    />
                )}
            </div>
        </div>
    )
}

export default VerifyEmailScreen
