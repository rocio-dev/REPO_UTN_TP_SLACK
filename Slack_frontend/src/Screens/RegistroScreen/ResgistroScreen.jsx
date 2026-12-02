import React from "react";
import useForm from "../../hooks/useForm";
import useRequest from "../../hooks/useRequest";
import { registro } from "../../services/auth.services";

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
        <div>
            <h1>
                Registrate
            </h1>
            <p>Tenes que crearte una cuenta para entrar en nuestra página
            </p>
            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="name">Nombre</label>
                    <input type="name" id="name" name="name" value={formState.name} 
                    onChange={handleChangeInput}/>
                </div>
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
                    : <button type="submit">Registrate</button>
                }
                {
                    response && !loading && <span style={{color:'greenyellow'}}> Te registraste correctamente</span>
                }
            </form>
        </div>
    )
}

export default RegistroScreen