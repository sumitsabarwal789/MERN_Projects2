import React from "react";
import SignUp from "./SignUp";
import { Route, Routes } from "react-router";
import Verify from "./Verify";

function AuthLayout() {
  return (
    <>
      <Routes>
        <Route path="/SignUp" element={<SignUp />}></Route>

        <Route path="/Verify" element={<Verify />}></Route>
      </Routes>
    </>
  );
}

export default AuthLayout;
