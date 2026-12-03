import { useEffect, useRef, useState } from "react";
import { avatarColor, getInitials } from "../../utils/avatar.utils";
import "./WorkspaceChat.css";

function getStorageKey(workspaceId) {
  return `workspace_chat_${workspaceId}`;
}

function readStoredMessages(workspaceId) {
  if (!workspaceId) return [];
  try {
    const raw = localStorage.getItem(getStorageKey(workspaceId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function formatHour(isoDate) {
  try {
    return new Date(isoDate).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function WorkspaceChat({
  workspaceId,
  workspaceName,
  members,
  currentUser,
}) {
  const [messages, setMessages] = useState(() => readStoredMessages(workspaceId));
  const [messageText, setMessageText] = useState("");
  const [selectedSenderId, setSelectedSenderId] = useState(
    () => currentUser?.id ?? ""
  );
  const messagesEndRef = useRef(null);

  useEffect(() => {
    setMessages(readStoredMessages(workspaceId));
  }, [workspaceId]);

  useEffect(() => {
    if (currentUser?.id && !selectedSenderId) {
      setSelectedSenderId(String(currentUser.id));
    }
  }, [currentUser?.id, selectedSenderId]);

  useEffect(() => {
    if (!workspaceId) return;
    localStorage.setItem(getStorageKey(workspaceId), JSON.stringify(messages));
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, workspaceId]);

  function resolveSender() {
    const chosenMember = members.find(
      (miembro) => String(miembro.usuario_id) === String(selectedSenderId)
    );
    if (chosenMember) {
      return {
        id: String(chosenMember.usuario_id),
        nombre: chosenMember.nombre,
      };
    }
    return {
      id: String(currentUser?.id ?? "local-user"),
      nombre: currentUser?.nombre || "Tú",
    };
  }

  function handleSendMessage(event) {
    event.preventDefault();
    const trimmed = messageText.trim();
    if (!trimmed) return;

    const sender = resolveSender();
    const newMessage = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      senderId: sender.id,
      senderName: sender.nombre,
      text: trimmed,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newMessage]);
    setMessageText("");
  }

  return (
    <section className="workspace-chat">
      <div className="workspace-chat-topbar">
        <div className="workspace-chat-topbar-info">
          <div className="workspace-chat-group-avatar">
            {getInitials(workspaceName || "W")}
          </div>
          <div>
            <h2 className="workspace-chat-group-title">
              {workspaceName || "Chat del espacio"}
            </h2>
            <p className="workspace-chat-group-subtitle">
              {members.length} miembro{members.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        {members.length > 1 && (
          <label className="workspace-chat-sender-picker">
            <span>Escribir como:</span>
            <select
              className="workspace-chat-sender-select"
              value={selectedSenderId}
              onChange={(event) => setSelectedSenderId(event.target.value)}
            >
              {members.map((miembro) => (
                <option key={miembro.miembro_id} value={String(miembro.usuario_id)}>
                  {miembro.nombre}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="workspace-chat-messages">
        {messages.length === 0 ? (
          <div className="workspace-chat-empty">
            Todavía no hay mensajes en este espacio de trabajo. ¡Escribí el primero!
          </div>
        ) : (
          messages.map((msg) => {
            const isOwn =
              currentUser?.id && String(msg.senderId) === String(currentUser.id);

            return (
              <div
                key={msg.id}
                className={`workspace-chat-row ${
                  isOwn ? "workspace-chat-row--own" : "workspace-chat-row--other"
                }`}
              >
                <div
                  className={`workspace-chat-bubble ${
                    isOwn
                      ? "workspace-chat-bubble--own"
                      : "workspace-chat-bubble--other"
                  }`}
                >
                  {!isOwn && (
                    <span
                      className="workspace-chat-sender"
                      style={{ color: avatarColor(msg.senderName) }}
                    >
                      {msg.senderName}
                    </span>
                  )}
                  <p className="workspace-chat-text">{msg.text}</p>
                  <div className="workspace-chat-meta">
                    <span>{formatHour(msg.createdAt)}</span>
                    {isOwn && <span className="workspace-chat-checks">✓✓</span>}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="workspace-chat-composer" onSubmit={handleSendMessage}>
        <input
          type="text"
          className="workspace-chat-input"
          placeholder="Escribí un mensaje..."
          value={messageText}
          onChange={(event) => setMessageText(event.target.value)}
        />
        <button
          type="submit"
          className="workspace-chat-send-btn"
          disabled={!messageText.trim()}
          aria-label="Enviar mensaje"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
          </svg>
        </button>
      </form>
    </section>
  );
}
