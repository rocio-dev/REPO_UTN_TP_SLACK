import usuario_repository from "../repository/Usuario.repository.js"
import ServerError from "../utils/error.utils.js"
import { comprobar_hash, incriptacion_contraseña } from "../utils/bcrypt.utils.js"
import jwt from "jsonwebtoken";
import mailer_transporter from "../config/mailer.config.js";
import ENVIRONMENT from "../config/environment.config.js";
import {
  solicitarResetContraseña as solicitarResetContraseña_service,
  resetearContraseña as resetearContraseña_service
} from "../services/auth.services.js";

export async function registrarse (request, response) {


            console.log("[Registro]",request.body)
    
            const {nombre, contraseña, email}= request.body
    
            if(!nombre|| !contraseña || !email){
                throw new ServerError(
                "Es requerido el Nombre, contraseña y email para registrarte",
                400
                )
            }
    
            if (!(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
                throw new ServerError(
                    "Email es incorrecto",
                    400
                )

        }
    
            const email_utilizado = await usuario_repository.BuscarUsuarioporEmail(email)
            if(email_utilizado){
                throw new ServerError(
                    "Ya hay una cuenta con este Email",
                    400
                )
            }

            const contraseña_hash = await incriptacion_contraseña(contraseña)
    
            await usuario_repository.crearUsuario(nombre, contraseña_hash, email)

            const token_verificar_email= jwt.sign(
                {
                    email:email
                },
                ENVIRONMENT.JWT_SECRET_KEY,
                {
                    expiresIn: '7d'
                }
            )

            await mailer_transporter.sendMail(
                {
                    to: email,
                    from: ENVIRONMENT.GMAIL_USER,
                    subject:'Verifica tu cuenta',
                    html:`
                    <!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Verifica tu cuenta</title>
</head>
<body style="margin:0; padding:0; background:#f3f4f6; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f3f4f6; padding:20px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" max-width="600" cellspacing="0" cellpadding="0" border="0" style="background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 4px 6px -1px rgba(0,0,0,0.1);">
          <tr>
            <td align="center" style="padding:40px 32px 32px; background:linear-gradient(135deg,#481A54,#6d28d9);">
              <h1 style="color:#ffffff; margin:0; font-size:28px; font-weight:700; letter-spacing:-0.5px;">Slack</h1>
              <p style="color:#e9d5f3; margin:8px 0 0; font-size:16px; font-weight:400;">Verifica tu cuenta</p>
            </td>
          </tr>
          <tr>
            <td style="padding:32px; color:#111827; font-size:16px; line-height:1.6;">
              <h2 style="margin:0 0 16px; font-size:20px; font-weight:600; color:#111827;">Hola,</h2>
              <p style="margin:0 0 20px; color:#4b5563;">Gracias por registrarte en nuestra plataforma. Solo falta un paso para activar tu cuenta:</p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:24px 0;">
                <tr>
                  <td align="center">
                    <a href="${ENVIRONMENT.URL_FRONTEND}/verify-email?token_email_verificado=${token_verificar_email}" style="display:inline-block; background:#481A54; color:#ffffff; text-decoration:none; padding:14px 28px; border-radius:8px; font-weight:600; font-size:16px; box-shadow:0 4px 6px -1px rgba(72,26,84,0.3);">Verificar mi correo</a>
                  </td>
                </tr>
              </table>
              <p style="margin:0; color:#6b7280; font-size:14px;">Si no solicitaste esta cuenta, puedes ignorar este mensaje.</p>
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
                    `
                }
            )
    
            return response.send({
                message: "Ya estas registrado. Bienvenido",
                ok:true,
                status: 201
        })
    
        }


export async function login(request, response) {

    const {email, contraseña} = request.body

        if (
        !email || !contraseña || typeof email !== "string" || typeof contraseña !== "string"
            ){
        throw new ServerError(
            "La contraseña y el email son requeridos",
            400
        )
    }

        if (!(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
                throw new ServerError(
                    "Email es incorrecto",
                    400
                )
            }
    
    const user= await usuario_repository.BuscarUsuarioporEmail(email)
        if(!user){
            throw new ServerError(
                "Usuario no encontrado",
                404
            )
        }

        if(!user.email_verificado){
            throw new ServerError(
                "Email no verificado",
                403
            )
        }
    const contraseñaValida= await comprobar_hash(contraseña, user.contraseña)
        if (!contraseñaValida){
            throw new ServerError(
                "Credencial incorrecta",
                400
            )
        }
    
    const credencial_token= jwt.sign(
        {
            id: user._id,
            nombre: user.nombre,
            email: user.email
        },
        ENVIRONMENT.JWT_SECRET_KEY
    )
    
    return response.send({
        message: "Te pudiste logear correctamente",
        ok:true,
        status:200,
        data:{
            credencial_token
        }
})
}
export async function verificarEmail(request, response){
    const {token_verificar_email}= request.params
    
    const{email}=jwt.verify(token_verificar_email, ENVIRONMENT.JWT_SECRET_KEY)

    const usuario_encontrado= await usuario_repository.BuscarUsuarioporEmail(email)
        if (!usuario_encontrado){
            throw new ServerError("Usuario no encontrado",404)
        }

        if(!usuario_encontrado.activo){
            throw new ServerError(
                "El Usuario esta desactivado de la plataforma. Si esto lo consideras un error contactate con nuestro soporte",
                400
            )
        }

        if(usuario_encontrado.email_verificado){
            throw new ServerError("Ya estas verificado", 400)
        }

        await usuario_repository.actualizarX_ID(usuario_encontrado._id,{email_verificado: true})
    

return response.status(200).send({
    ok: true,
    status: 200,
    message:"Usuario verificado existosamente"
})
}

export async function resendVerificarEmail(request, response){
    const {email}= request.params

    if(!email){
        return response.status(200).send({
            ok: true,
            status: 200,
            message:"Se enviara un mail con los pasos para verificar en caso de que esta cuenta exista"
        })
    }

    const usuario_encontrado= await usuario_repository.BuscarUsuarioporEmail(email)

    // Solo enviar el mail si el usuario existe, está activo y no está verificado.
    // Nunca revelamos si el email existe o no.
    if (usuario_encontrado && usuario_encontrado.activo && !usuario_encontrado.email_verificado) {
        const token_verificar_email= jwt.sign(
            {
                email:email
            },
            ENVIRONMENT.JWT_SECRET_KEY,
            {
                expiresIn: '7d'
            }
        )

        await mailer_transporter.sendMail(
            {
                to: email,
                from: ENVIRONMENT.GMAIL_USER,
                subject:'Reenvío: Verifica tu cuenta',
                html:`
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
                                    <a href="${ENVIRONMENT.URL_FRONTEND}/verify-email?token_email_verificado=${token_verificar_email}" style="display:inline-block; background:#481A54; color:#ffffff; text-decoration:none; padding:14px 28px; border-radius:8px; font-weight:600; font-size:16px; box-shadow:0 4px 6px -1px rgba(72,26,84,0.3);">Verificar mi correo</a>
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
                `
            }
        )
    }

    return response.status(200).send({
        ok: true,
        status: 200,
        message:"Se enviara un mail con los pasos para verificar en caso de que esta cuenta exista"
    })
}

export async function solicitarResetContraseña(request, response){
    const {email}= request.body

    await solicitarResetContraseña_service({email})

    return response.status(200).send({
        ok: true,
        status: 200,
        message:"Si la cuenta existe y esta activa, recibiras un correo con el enlace para restablecer tu contraseña"
    })
}

export async function resetearContraseña(request, response){
    const {token, nuevaContraseña}= request.body

    await resetearContraseña_service({token, nuevaContraseña})

    return response.status(200).send({
        ok: true,
        status: 200,
        message:"Contraseña restablecida exitosamente. Ya puedes iniciar sesion con tu nueva contraseña"
    })
}