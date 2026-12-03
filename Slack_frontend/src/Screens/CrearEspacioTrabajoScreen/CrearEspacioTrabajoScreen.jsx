import React, { useState, useEffect } from "react";
import useForm from "../../hooks/useForm";
import { crearEspacioTrabajo } from "../../services/workspace.js";
import useRequest from "../../hooks/useRequest";
import { useNavigate } from "react-router";
import "./CrearEspacioTrabajoScreen.css";

function CrearEspacioTrabajoScreen() {
  const initial_state = { nombre: "", descripcion: "" };
  const { formState, handleChangeInput } = useForm(initial_state);
  const { loading, response, error, sendRequest } = useRequest();
  const navigate = useNavigate();

  const [mensaje, setMensaje] = useState("");
  const [tipoMensaje, setTipoMensaje] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setMensaje("");
    sendRequest(async () => crearEspacioTrabajo(formState));
  }

  useEffect(() => {
    if (error && !loading) {
      setMensaje(error);
      setTipoMensaje("error");
    }
    if (response && response.ok && !loading) {
      setMensaje("Espacio de trabajo creado exitosamente");
      setTipoMensaje("success");
      setTimeout(() => {
        navigate("/");
      }, 1200);
    }
  }, [response, error, loading, navigate]);

  return (
    <div className="crear-ET-contenedor">
      <div className="crear-ET-tarjeta">
        <h1 className="crear-ET-titulo">Crear espacio de trabajo</h1>
        <p className="crear-ET-subtitulo">
          Ingresá el nombre y una descripción para tu nuevo espacio de trabajo.
        </p>

        <form onSubmit={handleSubmit} className="crear-ET-form">
          <div className="crear-ET-campo">
            <label htmlFor="nombre" className="crear-ET-label">Nombre</label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              value={formState.nombre}
              onChange={handleChangeInput}
              className="crear-ET-input"
              placeholder="Ej: Proyecto Alpha"
              maxLength={30}
            />
          </div>

          <div className="crear-ET-campo">
            <label htmlFor="descripcion" className="crear-ET-label">Descripción</label>
            <input
              type="text"
              id="descripcion"
              name="descripcion"
              value={formState.descripcion}
              onChange={handleChangeInput}
              className="crear-ET-input"
              placeholder="Breve descripción del espacio"
              maxLength={200}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="crear-ET-boton"
          >
            {loading ? "Creando..." : "Crear espacio de trabajo"}
          </button>
        </form>

        {mensaje && (
          <p
            style={{
              marginTop: "1rem",
              fontSize: "13px",
              color: tipoMensaje === "error" ? "#ef4444" : "#10b981",
              fontWeight: "500",
            }}
          >
            {mensaje}
          </p>
        )}

        <p className="crear-ET-link">
          ¿Ya tenés uno? <a href="/">Volver a los espacios de trabajo</a>
        </p>
      </div>
    </div>
  );
}

export default CrearEspacioTrabajoScreen;
