import { createContext, useContext } from "react";

// Kept apart from the provider files so those only export components (React Fast Refresh).
export const UserContext = createContext();
export const SocketContext = createContext();
export const ColorModeContext = createContext({ mode: "dark", toggleMode: () => {} });

export const useSocket = () => useContext(SocketContext);
export const useColorMode = () => useContext(ColorModeContext);
