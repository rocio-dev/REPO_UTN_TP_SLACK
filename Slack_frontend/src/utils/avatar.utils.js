/**
 * Devuelve las iniciales (hasta 2 letras) a partir de un nombre completo.
 */
export function getInitials(nombre) {
  if (!nombre) return "?";
  const partes = nombre.trim().split(/\s+/);
  if (partes.length >= 2) {
    return (partes[0][0] + partes[1][0]).toUpperCase();
  }
  return partes[0][0].toUpperCase();
}

/**
 * Genera un color HSL determinista para el avatar de un usuario según su nombre.
 */
export function avatarColor(nombre) {
  const texto = nombre || "";
  let hash = 0;
  for (let i = 0; i < texto.length; i++) {
    hash = texto.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 70%, 65%)`;
}
