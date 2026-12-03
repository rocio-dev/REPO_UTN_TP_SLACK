export function plantillaVerificacionResend({ urlFrontend, token }) {
  return `
  <!DOCTYPE html>
  <html lang="es">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reenvío: Verifica tu cuenta</title>
  </head>
  <body style="margin:0; padding:0; background:#f3f4f6; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f3f4f6; padding:20px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" max-width="600" cellspacing="0" cellpadding="0" border="0" style="background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 4px 6px -1px rgba(0,0,0,0.1);">
            <tr>
              <td align="center" style="padding:40px 32px 32px; background:linear-gradient(135deg,#481A54,#6d28d9);">
                <h1 style="color:#ffffff; margin:0; font-size:28px; font-weight:700; letter-spacing:-0.5px;">Slack Clone</h1>
                <p style="color:#e9d5f3; margin:8px 0 0; font-size:16px; font-weight:400;">Reenvío: Verifica tu cuenta</p>
              </td>
            </tr>
            <tr>
              <td style="padding:32px; color:#111827; font-size:16px; line-height:1.6;">
                <h2 style="margin:0 0 16px; font-size:20px; font-weight:600; color:#111827;">Hola de nuevo,</h2>
                <p style="margin:0 0 24px; color:#4b5563;">Te estamos reenviando el enlace de verificación para que puedas activar tu cuenta:</p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:24px 0;">
                  <tr>
                    <td align="center">
                      <a href="${urlFrontend}/verify-email?token_email_verificado=${token}" style="display:inline-block; background:#481A54; color:#ffffff; text-decoration:none; padding:14px 28px; border-radius:8px; font-weight:600; font-size:16px; box-shadow:0 4px 6px -1px rgba(72,26,84,0.3);">Verificar mi correo</a>
                    </td>
                  </tr>
                </table>
                <p style="margin:0; color:#6b7280; font-size:14px;">Si no solicitaste este reenvío, puedes ignorar este mensaje con total seguridad.</p>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:24px 32px; border-top:1px solid #e5e7eb;">
                <p style="margin:0; color:#9ca3af; font-size:13px; line-height:1.5;">
                  © 2026 Slack Clone. Todos los derechos reservados.<br>
                  Este es un correo automático, por favor no respondas a este mensaje.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
}
