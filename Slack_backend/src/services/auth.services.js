/*
 * Capa de servicios de autenticación.
 * Contiene la lógica de negocio de los endpoints de auth:
 * - registro de usuario
 * - login (verifica usuario, compara contraseña y crea token de acceso)
 * - verificación de email
 * - reenvío de correo de verificación
 */

import usuario_repository from "../repository/Usuario.repository.js";
import ServerError from "../utils/error.utils.js";
import { comprobar_hash, incriptacion_contraseña } from "../utils/bcrypt.utils.js";
import jwt from "jsonwebtoken";
import mailer_transporter from "../config/mailer.config.js";
import ENVIRONMENT from "../config/environment.config.js";
import {
  plantillaVerificacionRegistro,
  plantillaVerificacionResend
} from "../utils/email-templates/index.js";

const generarTokenVerificacion = (email) =>
  jwt.sign({ email }, ENVIRONMENT.JWT_SECRET_KEY, { expiresIn: "7d" });

const enviarCorreoVerificacion = async (email, token, tipo = "registro") => {
  const html =
    tipo === "resend"
      ? plantillaVerificacionResend({
          urlFrontend: ENVIRONMENT.URL_FRONTEND,
          token
        })
      : plantillaVerificacionRegistro({
          urlFrontend: ENVIRONMENT.URL_FRONTEND,
          token
        });

  await mailer_transporter.sendMail({
    to: email,
    from: ENVIRONMENT.GMAIL_USER,
    subject: tipo === "resend" ? "Reenvío: Verifica tu cuenta" : "Verifica tu cuenta",
    html
  });
};

/**
 * Registra un nuevo usuario y envía el correo de verificación.
 */
export async function registrarse({ nombre, contraseña, email }) {
  if (!nombre || !contraseña || !email) {
    throw new ServerError(
      "Es requerido el Nombre, contraseña y email para registrarte",
      400
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ServerError("Email es incorrecto", 400);
  }

  const email_utilizado = await usuario_repository.BuscarUsuarioporEmail(email);
  if (email_utilizado) {
    throw new ServerError("Ya hay una cuenta con este Email", 400);
  }

  const contraseña_hash = await incriptacion_contraseña(contraseña);
  await usuario_repository.crearUsuario(nombre, contraseña_hash, email);

  const token_verificar_email = generarTokenVerificacion(email);
  await enviarCorreoVerificacion(email, token_verificar_email, "registro");

  return {
    message: "Ya estas registrado. Bienvenido",
    ok: true,
    status: 201
  };
}

/**
 * Autentica un usuario: verifica que exista, compara la contraseña y crea el token de acceso.
 */
export async function login({ email, contraseña }) {
  if (
    !email ||
    !contraseña ||
    typeof email !== "string" ||
    typeof contraseña !== "string"
  ) {
    throw new ServerError("La contraseña y el email son requeridos", 400);
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ServerError("Email es incorrecto", 400);
  }

  const user = await usuario_repository.BuscarUsuarioporEmail(email);
  if (!user) {
    throw new ServerError("Usuario no encontrado", 404);
  }

  if (!user.email_verificado) {
    throw new ServerError("Email no verificado", 403);
  }

  const contraseñaValida = await comprobar_hash(contraseña, user.contraseña);
  if (!contraseñaValida) {
    throw new ServerError("Credencial incorrecta", 400);
  }

  const credencial_token = jwt.sign(
    {
      id: user._id,
      nombre: user.nombre,
      email: user.email
    },
    ENVIRONMENT.JWT_SECRET_KEY
  );

  return {
    message: "Te pudiste logear correctamente",
    ok: true,
    status: 200,
    data: {
      credencial_token
    }
  };
}

/**
 * Verifica el email de un usuario a partir de su token JWT.
 */
export async function verificarEmail({ token_verificar_email }) {
  const { email } = jwt.verify(token_verificar_email, ENVIRONMENT.JWT_SECRET_KEY);

  const usuario_encontrado = await usuario_repository.BuscarUsuarioporEmail(email);
  if (!usuario_encontrado) {
    throw new ServerError("Usuario no encontrado", 404);
  }

  if (!usuario_encontrado.activo) {
    throw new ServerError(
      "El Usuario esta desactivado de la plataforma. Si esto lo consideras un error contactate con nuestro soporte",
      400
    );
  }

  if (usuario_encontrado.email_verificado) {
    throw new ServerError("Ya estas verificado", 400);
  }

  await usuario_repository.actualizarX_ID(usuario_encontrado._id, {
    email_verificado: true
  });

  return {
    ok: true,
    status: 200,
    message: "Usuario verificado existosamente"
  };
}

/**
 * Reenvía el correo de verificación si el usuario existe, está activo y no está verificado.
 */
export async function resendVerificarEmail({ email }) {
  const usuario_encontrado = await usuario_repository.BuscarUsuarioporEmail(email);

  // Solo enviar el mail si el usuario existe, está activo y no está verificado.
  // Nunca revelamos si el email existe o no.
  if (usuario_encontrado && usuario_encontrado.activo && !usuario_encontrado.email_verificado) {
    const token_verificar_email = generarTokenVerificacion(email);
    await enviarCorreoVerificacion(email, token_verificar_email, "resend");
  }

  return {
    ok: true,
    status: 200,
    message: "Se enviara un mail con los pasos para verificar en caso de que esta cuenta exista"
  };
}
