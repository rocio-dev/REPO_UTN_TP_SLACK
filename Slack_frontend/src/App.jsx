import React from "react";
import { Route, Routes } from "react-router";
import HomeScreen from "./Screens/HomeScreen/HomeScreen";
import LoginScreen from "./Screens/LoginScreen/LoginScreen";
import RegistroScreen from "./Screens/RegistroScreen/ResgistroScreen";
import VerifyEmailScreen from "./Screens/VerifyEmailScreen/VerifyEmailScreen";
import ResendVerifyEmailScreen from "./Screens/ResendVerifyEmailScreen/ResendVerifyEmailScreen";
import AuthMiddleware from "./Middlewares/auth_middleware";

export const App =() =>{
  return (
    <Routes>
      <Route element={<AuthMiddleware/>}>

      <Route path="/" element= {<HomeScreen/>}/>

      </Route>
      <Route path="/login" element= {<LoginScreen/>}/>
      <Route path="/registrarse" element= {<RegistroScreen/>}/>
      <Route path="/verify-email" element={<VerifyEmailScreen/>} />
      <Route path="/resend-verificar-email" element={<ResendVerifyEmailScreen/>} />
    </Routes>
  )
}

export default App