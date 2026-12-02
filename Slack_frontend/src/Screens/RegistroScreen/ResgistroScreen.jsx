import React, { useEffect } from "react";
import useForm from "../../hooks/useForm";
import useRequest from "../../hooks/useRequest";
import { registro } from "../../services/auth.services";
import { useNavigate } from "react-router";
import "./RegistroScreen.css";

function RegistroScreen(){
    const initial_state= {nombre: '',email:'', password:''}
    const {formState, handleChangeInput}= useForm(initial_state)
    const {loading,response,error, sendRequest}= useRequest()

    async function handleSubmit(event){
            event.preventDefault()
            sendRequest(
                async ()=> registro(formState.name, formState.email, formState.password)
        )
    }

    return(
        <div className="registro-contenedor">
            <div className="registro-tarjeta">
                <img src="/logo.svg" alt="Slack" className="logo" />
                <h1 className="registro-titulo">
                    Registrate
                </h1>
                <p className="registro-subtitulo">Tenes que crearte una cuenta para entrar en nuestra página
                </p>
                <form onSubmit={handleSubmit} className="registro-form">
                    <div className="registro-campo">
                        <label htmlFor="name" className="registro-label">Nombre</label>
                        <input type="name" id="name" name="name" value={formState.name} 
                        onChange={handleChangeInput} className="registro-input"/>
                    </div>
                    <div className="registro-campo">
                        <label htmlFor="email" className="registro-label">Email</label>
                        <input type="email" id="email" name="email" value={formState.email} 
                        onChange={handleChangeInput} className="registro-input"/>
                    </div>
                    <div className="registro-campo">
                        <label htmlFor="password" className="registro-label">Contraseña</label>
                        <input type="password" id="password" name="password" value={formState.password}
                        onChange={handleChangeInput} className="registro-input"/>
                    </div>

                    {
                        error && !loading && <span className="registro-mensaje-error">ERROR: {error} </span>
                    }
                    {
                        loading
                        ? <button type="submit" disabled={true} className="registro-boton">Cargando...</button>
                        : <button type="submit" className="registro-boton">Registrate</button>
                    }
                    {
                        response && !loading && <span className="registro-mensaje-exito"> Te registraste correctamente. Revisa tu email para verificar tu cuenta</span>
                    }
                </form>
                <p className="registro-link">
                    ¿Ya tenés cuenta? <a href="/login">Ingresá aquí</a>
                </p>
            </div>
        </div>
    )
}

export default RegistroScreen