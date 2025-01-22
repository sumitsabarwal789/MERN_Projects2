import React from "react";
import SignUp from "./SignUp";
import { Route, Routes } from "react-router";
import Login from "./LogIn";

function AuthLayout() {
  return (
    <>
      <Routes>
        <Route path="/SignUp" element={<SignUp />}></Route>
        <Route path="/SignIn" element={<Login />}></Route>
      </Routes>
    </>
  );
}

export default AuthLayout;
