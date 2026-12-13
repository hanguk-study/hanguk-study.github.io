import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./app/globals.css";
import Pronunciation from "./app/pronunciation/page";
import { registerApp } from "./pwa";

createRoot(document.getElementById("root")!).render(<StrictMode><Pronunciation /></StrictMode>);
registerApp();
