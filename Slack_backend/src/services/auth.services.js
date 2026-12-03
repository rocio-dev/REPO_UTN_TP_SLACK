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
  plantillaVerificacionResend,
  plantillaResetContraseña
} from "../utils/email-templates/index.js";

const generarTokenVerificacion = (email) =>
  jwt.sign({ email }, ENVIRONMENT.JWT_SECRET_KEY, { expiresIn: "7d" });

const generarTokenReset = (email) =>
  jwt.sign({ email }, ENVIRONMENT.JWT_SECRET_KEY, { expiresIn: "1h" });

const enviarCorreoResetContraseña = async (email, token) => {
  const html = plantillaResetContraseña({
    urlFrontend: ENVIRONMENT.URL_FRONTEND,
    token
  });

  await mailer_transporter.sendMail({
    to: email,
    from: ENVIRONMENT.GMAIL_USER,
    subject: "Restablece tu contraseña",
    html
  });
};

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

/**
 * Solicita el restablecimiento de contraseña.
 * Si el usuario existe y esta activo, se genera un token de un solo uso,
 * se guarda en el usuario junto con su fecha de expiracion y se envia un
 * correo con el enlace para restablecer la contraseña.
 * Siempre responde con exito generico para no revelar si el email existe.
 */
export async function solicitarResetContraseña({ email }) {
  if (!email || typeof email !== "string") {
    throw new ServerError("El email es requerido", 400);
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ServerError("Email es incorrecto", 400);
  }

  const usuario_encontrado = await usuario_repository.BuscarUsuarioporEmail(email);

  // Solo enviamos el mail si el usuario existe y esta activo.
  // Nunca revelamos si el email esta registrado o no.
  if (usuario_encontrado && usuario_encontrado.activo) {
    const token_reset = generarTokenReset(email);
    const expiracion = new Date(Date.now() + 60 * 60 * 1000); // 1 hora

    await usuario_repository.actualizarX_ID(usuario_encontrado._id, {
      reset_token: token_reset,
      reset_token_expira: expiracion
    });

    await enviarCorreoResetContraseña(email, token_reset);
  }

  return {
    ok: true,
    status: 200,
    message: "Si la cuenta existe y esta activa, recibiras un correo con el enlace para restablecer tu contraseña"
  };
}

/**
 * Restablece la contraseña de un usuario a partir de su token de reset.
 * Valida que el token sea valido, pertenezca al usuario y no haya expirado.
 */
export async function resetearContraseña({ token, nuevaContraseña }) {
  if (!token || !nuevaContraseña) {
    throw new ServerError("El token y la nueva contraseña son requeridos", 400);
  }

  if (typeof nuevaContraseña !== "string" || nuevaContraseña.length < 6) {
    throw new ServerError("La contraseña debe tener al menos 6 caracteres", 400);
  }

  const { email } = jwt.verify(token, ENVIRONMENT.JWT_SECRET_KEY);

  const usuario_encontrado = await usuario_repository.BuscarUsuarioporEmail(email);
  if (!usuario_encontrado) {
    throw new ServerError("Usuario no encontrado", 404);
  }

  if (
    !usuario_encontrado.reset_token ||
    usuario_encontrado.reset_token !== token
  ) {
    throw new ServerError("Token invalido o ya utilizado", 400);
  }

  if (
    !usuario_encontrado.reset_token_expira ||
    new Date(usuario_encontrado.reset_token_expira) < new Date()
  ) {
    throw new ServerError("El token ha expirado. Solicita un nuevo restablecimiento", 400);
  }

  const contraseña_hash = await incriptacion_contraseña(nuevaContraseña);

  await usuario_repository.actualizarX_ID(usuario_encontrado._id, {
    contraseña: contraseña_hash,
    reset_token: null,
    reset_token_expira: null
  });

  return {
    ok: true,
    status: 200,
    message: "Contraseña restablecida exitosamente. Ya puedes iniciar sesion con tu nueva contraseña"
  };
}
