import { createContext, useContext } from "react";
import { routes } from "../catalog";

export const LibraryRoutes = createContext(routes);
export const useLibraryRoutes = () => useContext(LibraryRoutes);
