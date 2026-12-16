// Global CSS first: its @layer line must be the first the page sees (see index.css).
import "./index.css";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router";
import { MotionConfig } from "motion/react";
import { LinkProvider } from "@astryxdesign/core/Link";
import { ColorModeProvider } from "./context/ColorModeProvider.jsx";
import { UserProvider } from "./context/UserContext.jsx";
import RouterLink from "./lib/RouterLink.jsx";
import SiteShell from "./components/layout/SiteShell.jsx";
import App from "./App.jsx";
import AuthLayout from "./routeHandler/Layout.jsx";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <ColorModeProvider>
      <LinkProvider component={RouterLink}>
        <MotionConfig reducedMotion="user">
          <UserProvider>
            <Routes>
              <Route element={<SiteShell />}>
                <Route path="/" element={<App />} />
                <Route path="*" element={<AuthLayout />} />
              </Route>
            </Routes>
          </UserProvider>
        </MotionConfig>
      </LinkProvider>
    </ColorModeProvider>
  </BrowserRouter>
);
