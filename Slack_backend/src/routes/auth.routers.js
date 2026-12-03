import express from "express";
import { login, registrarse, verificarEmail, resendVerificarEmail, solicitarResetContraseña, resetearContraseña } from "../controllers/controllers.registro.js";

const auth_router = express.Router()

auth_router.post('/registro', registrarse)
auth_router.post('/login', login)
auth_router.get('/verifica_email/:token_verificar_email', verificarEmail)
auth_router.get('/verifica-email/:email/resend', resendVerificarEmail)
auth_router.post('/forgot-password', solicitarResetContraseña)
auth_router.post('/reset-password', resetearContraseña)


export default auth_router