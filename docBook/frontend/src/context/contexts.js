import { createContext, useContext } from "react";

// Kept apart from UserContext.jsx so that file only exports a component (React Fast Refresh).
export const UserContext = createContext();
export const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);
