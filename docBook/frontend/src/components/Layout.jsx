import React from "react";
import SignUp from "./AuthLayout/SignUp";
import { Route, Routes } from "react-router";
import Login from "./AuthLayout/LogIn";
import SearchInput from "./Search/SearchInput";
import Doctors from "./Search/Doctors";
import ThankYou from "./thankyou/ThankYou";
import Checkout from "./Search/Checkout";
import Terms from "../Footer/Terms";
import PrivacyPolicy from "../Footer/PrivacyPolicy";
import Licensing from "../Footer/License";
import AboutDocBook from "../Footer/About";
import Blog from "../Footer/Blog";
import ContactUs from "../Footer/Contact";
import Confirm from "../screens/Confirm";
import Room from "../screens/Room";

function AuthLayout() {
  return (
    <>
      <Routes>
        {/* Routres for auth */}
        <Route path="/SignUp" element={<SignUp />}></Route>
        <Route path="/SignIn" element={<Login />}></Route>
        {/* Routes to get hospital and doctors */}
        <Route path="/search" element={<SearchInput />}></Route>
        <Route path="/doctors" element={<Doctors />}></Route>

        {/* Route for payment and redirect to thankYou */}
        <Route path="/thanks" element={<ThankYou />}></Route>
        <Route path="/payment" element={<Checkout />}></Route>

        {/* Routs for Footer */}
        <Route path="/terms" element={<Terms />} />
        <Route path="/policy" element={<PrivacyPolicy />} />
        <Route path="/license" element={<Licensing />} />
        <Route path="/about" element={<AboutDocBook />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/contacts" element={<ContactUs />} />

        {/* Routes for Video chat */}
        <Route path="/confirm" element={<Confirm />} />
        <Route path="/room/:roomId" element={<Room />} />
      </Routes>
    </>
  );
}

export default AuthLayout;
