import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "react-hot-toast";

import "./index.css";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <App />

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,

          style: {
            background: "#282C3B",
            color: "#F0EDF4",
            border: "1px solid #414354",
            borderRadius: "12px",
          },

          success: {
            iconTheme: {
              primary: "#A3BFA8",
              secondary: "#171923",
            },
          },

          error: {
            iconTheme: {
              primary: "#E5A5AE",
              secondary: "#171923",
            },
          },
        }}
      />
    </AuthProvider>
  </StrictMode>
);