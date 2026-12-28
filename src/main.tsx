import { MotionConfig } from "motion/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { App } from "@/app";
import "@/styles/globals.css";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Root does not exist");
}

// One route for every path: the Location module (location.helper.ts) decides what each URL shows,
// so react-router only keeps the URL and history.
const router = createBrowserRouter([{ path: "*", element: <App /> }]);

createRoot(root).render(
  <StrictMode>
    {/* Honour the OS "reduce motion" setting: transforms are skipped, fades remain. */}
    <MotionConfig reducedMotion="user">
      <RouterProvider router={router} />
    </MotionConfig>
  </StrictMode>
);
