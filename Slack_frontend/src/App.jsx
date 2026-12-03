import React from "react";
import { Route, Routes } from "react-router";
import HomeScreen from "./Screens/HomeScreen/HomeScreen";
import CrearEspacioTrabajoScreen from "./Screens/CrearEspacioTrabajoScreen/CrearEspacioTrabajoScreen";
import WorkspaceScreen from "./Screens/WorkspaceScreen/WorkspaceScreen";
import { WorkspaceContextProvider } from "./context/WorkspaceContext";
import LoginScreen from "./Screens/LoginScreen/LoginScreen";
import RegistroScreen from "./Screens/RegistroScreen/ResgistroScreen";
import VerifyEmailScreen from "./Screens/VerifyEmailScreen/VerifyEmailScreen";
import ResendVerifyEmailScreen from "./Screens/ResendVerifyEmailScreen/ResendVerifyEmailScreen";
import OlvideContraseñaScreen from "./Screens/OlvideContraseñaScreen/OlvideContraseñaScreen";
import ResetearContraseñaScreen from "./Screens/ResetearContraseñaScreen/ResetearContraseñaScreen";
import AuthMiddleware from "./Middlewares/auth_middleware";

export const App =() =>{
  return (
    <Routes>
      <Route element={<AuthMiddleware/>}>

      <Route path="/" element= {<HomeScreen/>}/>
      <Route path="/crear-ET" element= {<CrearEspacioTrabajoScreen/>}/>
      <Route path="/workspace/:workspace_id" element={<WorkspaceContextProvider />}>
        <Route index element={<WorkspaceScreen />} />
      </Route>

      </Route>
      <Route path="/login" element= {<LoginScreen/>}/>
      <Route path="/registrarse" element= {<RegistroScreen/>}/>
      <Route path="/verify-email" element={<VerifyEmailScreen/>} />
      <Route path="/resend-verificar-email" element={<ResendVerifyEmailScreen/>} />
      <Route path="/forgot-password" element={<OlvideContraseñaScreen/>} />
      <Route path="/reset-password" element={<ResetearContraseñaScreen/>} />
    </Routes>
  )
}

export default App