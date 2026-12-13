import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./app/globals.css";
import KoreanCourse from "./app/page";
import { registerApp } from "./pwa";

createRoot(document.getElementById("root")!).render(<StrictMode><KoreanCourse /></StrictMode>);
registerApp();
