import { Link } from "react-router";
import slackIcon from "../../assets/slack-icon.png";
import "./WorkspaceItem.css";

const SLACK_TEAM_AVATAR = slackIcon;

function getInitials(nombre) {
  if (!nombre) return "?";
  const partes = nombre.trim().split(/\s+/);
  if (partes.length >= 2) {
    return (partes[0][0] + partes[1][0]).toUpperCase();
  }
  return partes[0][0].toUpperCase();
}

function avatarColor(nombre) {
  let hash = 0;
  for (let i = 0; i < nombre.length; i++) {
    hash = nombre.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 70%, 65%)`;
}

export default function WorkspaceItem({ espacio }) {
  const miembros = espacio.miembros ?? [];
  const totalMiembros = miembros.length;
  const miembrosParaMostrar = miembros.slice(0, 4);

  return (
    <Link
      to={`/workspace/${espacio.workspace_id}`}
      className="workspace-item"
    >
      <div className="workspace-item-content">
        <div className="workspace-item-avatar">
          <img src={SLACK_TEAM_AVATAR} alt="Espacio de trabajo" className="workspace-item-avatar-img" />
        </div>

        <div className="workspace-item-info">
          <div className="workspace-item-header">
            <span className="workspace-item-name">
              {espacio.nombre}
            </span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="workspace-item-chevron">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </div>
          <p className="workspace-item-members">
            {totalMiembros} miembro{totalMiembros !== 1 ? "s" : ""} · Más activos
          </p>

          <div className="workspace-item-avatars">
            {miembrosParaMostrar.map((miembro) => (
              <div
                key={miembro.miembro_id}
                title={`${miembro.nombre} (${miembro.rol})`}
                className="workspace-item-member-badge"
                style={{ background: avatarColor(miembro.nombre) }}
              >
                {getInitials(miembro.nombre)}
              </div>
            ))}
            {totalMiembros > 4 && (
              <div className="workspace-item-member-badge workspace-item-member-extra">
                +{totalMiembros - 4}
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
