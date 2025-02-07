import React from "react";
import SignUp from "./AuthLayout/SignUp";
import { Route, Routes } from "react-router";
import Login from "./AuthLayout/LogIn";
import SearchInput from "./Search/SearchInput";
import Doctors from "./Search/Doctors";
import ThankYou from "./thankyou/ThankYou";
import Checkout from "./Search/Checkout";

function AuthLayout() {
  return (
    <>
      <Routes>
        <Route path="/SignUp" element={<SignUp />}></Route>
        <Route path="/SignIn" element={<Login />}></Route>
        <Route path="/search" element={<SearchInput />}></Route>
        <Route path="/doctors" element={<Doctors />}></Route>
        <Route path="/thanks" element={<ThankYou />}></Route>
        <Route path="/payment" element={<Checkout />}></Route>
      </Routes>
    </>
  );
}

export default AuthLayout;
