import React from "react";
import SignUp from "./SignUp";
import { Route, Routes } from "react-router";

function AuthLayout() {
  return (
    <>
      <Routes>
        <Route path="/SignUp" element={<SignUp />}></Route>
      </Routes>
    </>
  );
}

export default AuthLayout;
