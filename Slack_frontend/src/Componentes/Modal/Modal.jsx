import React, { useEffect } from "react";
import "./Modal.css";

const icons = {
    success: "✅",
    error: "⚠️",
    info: "ℹ️",
};

const typeConfig = {
    success: { color: "#15803d", bg: "#ecfdf5", border: "1px solid #86efac" },
    error: { color: "#b91c1c", bg: "#fef2f2", border: "1px solid #fca5a5" },
    info: { color: "#481A54", bg: "#faf5ff", border: "1px solid #e9d5ff" },
};

export default function Modal({ open, onClose, title, message, children, type = "info" }) {
    if (!open) return null;

    // Cerrar con la tecla ESC
    useEffect(() => {
        function onEsc(e) {
            if (e.key === "Escape") onClose();
        }
        document.addEventListener("keydown", onEsc);
        return () => document.removeEventListener("keydown", onEsc);
    }, [onClose]);

    const config = typeConfig[type];
    const icon = icons[type];
    const hasChildren = children != null && React.Children.count(children) > 0;

    function handleClose(e) {
        if (e) e.stopPropagation();
        onClose();
    }

    const alertText = message || children;

    return (
        <div className="modal-box" style={{ backgroundColor: config.bg, border: config.border }}>
            <button className="modal-close" onClick={handleClose} aria-label="Cerrar">&times;</button>
            <span className="modal-icon" style={{ color: config.color }}>{icon}</span>
            <span className="modal-content">
                {title && (
                    <strong className="modal-title" style={{ color: config.color }}>
                        {title}
                    </strong>
                )}
                {title && alertText && <span className="modal-separator"> - </span>}
                {alertText && <span className="modal-message">{alertText}</span>}
            </span>
        </div>
    );
}
