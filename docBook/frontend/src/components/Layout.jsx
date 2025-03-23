import React, { useContext } from "react";
import { Route, Routes, Navigate } from "react-router";
import SignUp from "./AuthLayout/SignUp";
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
import { UserContext } from "../context/UserContext";

function ProtectedRoute({ children }) {
  const { email } = useContext(UserContext);
  return email ? children : <Navigate to="/SignIn" />;
}

function AuthLayout() {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/SignUp" element={<SignUp />} />
      <Route path="/SignIn" element={<Login />} />

      {/* Public Routes */}
      <Route path="/search" element={<SearchInput />} />
      <Route path="/doctors" element={<Doctors />} />

      {/* Protected Routes (Only accessible if logged in) */}
      <Route
        path="/thanks"
        element={
          <ProtectedRoute>
            <ThankYou />
          </ProtectedRoute>
        }
      />
      <Route
        path="/payment"
        element={
          <ProtectedRoute>
            <Checkout />
          </ProtectedRoute>
        }
      />
      <Route
        path="/confirm"
        element={
          <ProtectedRoute>
            <Confirm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/room/:joiningCode"
        element={
          <ProtectedRoute>
            <Room />
          </ProtectedRoute>
        }
      />

      {/* Footer Routes */}
      <Route path="/terms" element={<Terms />} />
      <Route path="/policy" element={<PrivacyPolicy />} />
      <Route path="/license" element={<Licensing />} />
      <Route path="/about" element={<AboutDocBook />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/contacts" element={<ContactUs />} />
    </Routes>
  );
}

export default AuthLayout;
