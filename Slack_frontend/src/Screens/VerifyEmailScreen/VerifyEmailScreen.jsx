import React, { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router";
import { verificarEmail } from "../../services/auth.services";
import useRequest from "../../hooks/useRequest";
import "./VerifyEmailScreen.css";

function VerifyEmailScreen(){
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token_email_verificado');
    const {loading, response, error, sendRequest}= useRequest();
    const navigate= useNavigate();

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

    useEffect(
        ()=>{
            if(response && response.ok){
                navigate('/login');
            }
        },
        [response, navigate]
    );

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
                { !loading && response && response.ok &&
                    <>
                        <p className="verify-email-mensaje verify-email-mensaje-exito">
                            Tu correo se verificó correctamente.
                        </p>
                        <p className="verify-email-mensaje-secundario">
                            Redirigiendo al inicio de sesión...
                        </p>
                    </>
                }
                { !loading && error &&
                    <>
                        <p className="verify-email-mensaje verify-email-mensaje-error">
                            ERROR: {error}
                        </p>
                        <p className="verify-email-link">
                            ¿No recibiste el correo? <a href="/registrarse">Regístrate aquí</a>
                        </p>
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
            </div>
        </div>
    )
}

export default VerifyEmailScreen
