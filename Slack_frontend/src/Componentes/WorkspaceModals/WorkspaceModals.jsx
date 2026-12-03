import { useEffect, useState } from "react";
import useForm from "../../hooks/useForm";
import useRequest from "../../hooks/useRequest";
import {
  actualizarEspacioTrabajo,
  eliminarEspacioTrabajo,
} from "../../services/workspace";
import "./WorkspaceModals.css";

function DialogWrapper({ title, onClose, children }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="workspace-modal-overlay" onClick={onClose}>
      <div
        className="workspace-modal-card"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="workspace-modal-close"
          onClick={onClose}
          aria-label="Cerrar"
        >
          &times;
        </button>
        <h2 className="workspace-modal-title">{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function DeleteWorkspaceModal({ workspace, onClose, onDeleted }) {
  const { loading, response, error, sendRequest } = useRequest();

  useEffect(() => {
    if (response?.ok && !loading) {
      onDeleted();
    }
  }, [response, loading, onDeleted]);

  function handleConfirmDelete() {
    sendRequest(() => eliminarEspacioTrabajo(workspace._id));
  }

  return (
    <DialogWrapper title="Eliminar espacio de trabajo" onClose={onClose}>
      <p className="workspace-modal-text">
        ¿Estás seguro de que querés eliminar el espacio de trabajo{" "}
        <strong>{workspace?.nombre}</strong>? Esta acción no se puede deshacer.
      </p>

      {error && <p className="workspace-modal-error">{error}</p>}

      <div className="workspace-modal-actions">
        <button
          type="button"
          className="workspace-modal-btn workspace-modal-btn-cancel"
          onClick={onClose}
          disabled={loading}
        >
          Cancelar
        </button>
        <button
          type="button"
          className="workspace-modal-btn workspace-modal-btn-danger"
          onClick={handleConfirmDelete}
          disabled={loading}
        >
          {loading ? "Eliminando..." : "Eliminar"}
        </button>
      </div>
    </DialogWrapper>
  );
}

export function RenameWorkspaceModal({ workspace, onClose, onUpdated }) {
  const { formState, handleChangeInput } = useForm({
    nombre: workspace?.nombre ?? "",
    descripcion: workspace?.descripcion ?? "",
  });
  const { loading, response, error, sendRequest } = useRequest();
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (response?.ok && !loading) {
      onUpdated();
    }
  }, [response, loading, onUpdated]);

  function handleSubmit(event) {
    event.preventDefault();
    if (!formState.nombre.trim()) {
      setValidationError("El nombre del espacio de trabajo es requerido");
      return;
    }
    setValidationError("");
    sendRequest(() =>
      actualizarEspacioTrabajo(workspace._id, {
        nombre: formState.nombre.trim(),
        descripcion: formState.descripcion,
      })
    );
  }

  const displayError = validationError || error;

  return (
    <DialogWrapper title="Renombrar espacio de trabajo" onClose={onClose}>
      <form onSubmit={handleSubmit} className="workspace-modal-form">
        <div className="workspace-modal-field">
          <label htmlFor="workspace-rename-nombre" className="workspace-modal-label">
            Nombre
          </label>
          <input
            id="workspace-rename-nombre"
            type="text"
            name="nombre"
            value={formState.nombre}
            onChange={handleChangeInput}
            maxLength={30}
            className="workspace-modal-input"
            placeholder="Nombre del espacio de trabajo"
          />
        </div>

        <div className="workspace-modal-field">
          <label htmlFor="workspace-rename-descripcion" className="workspace-modal-label">
            Descripción
          </label>
          <input
            id="workspace-rename-descripcion"
            type="text"
            name="descripcion"
            value={formState.descripcion}
            onChange={handleChangeInput}
            maxLength={200}
            className="workspace-modal-input"
            placeholder="Descripción del espacio de trabajo"
          />
        </div>

        {displayError && <p className="workspace-modal-error">{displayError}</p>}

        <button
          type="submit"
          className="workspace-modal-btn workspace-modal-btn-primary"
          disabled={loading}
        >
          {loading ? "Renombrando..." : "Renombrar"}
        </button>
      </form>
    </DialogWrapper>
  );
}
