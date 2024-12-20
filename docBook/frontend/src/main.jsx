import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router"; // Note: Corrected package to `react-router-dom`
import "./index.css";
import App from "./App.jsx";
import SignUp from "./components/AuthLayout/SignUp.jsx";
import AuthLayout from "./components/AuthLayout/AuthLayout.jsx";
import Verify from "./components/AuthLayout/Verify.jsx";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Routes>
      {/* Main App Route */}
      <Route path="/" element={<App />} />

      <Route path="*" element={<AuthLayout />}></Route>
    </Routes>
  </BrowserRouter>
);
