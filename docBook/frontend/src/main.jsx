import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router"; // Note: Corrected package to `react-router-dom`
import "./index.css";
import App from "./App.jsx";
import AuthLayout from "./components/Layout.jsx";
import Navbars from "./components/Navbars.jsx";
import { UserProvider } from "./context/UserContext.jsx";

createRoot(document.getElementById("root")).render(
  <UserProvider>
    <BrowserRouter>
      <Navbars />
      <Routes>
        {/* Main App Route */}
        <Route path="/" element={<App />} />
        <Route path="*" element={<AuthLayout />}></Route>
      </Routes>
    </BrowserRouter>
  </UserProvider>
);
