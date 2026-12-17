import React from "react";
import ReactDOM from "react-dom/client";
import { HashRouter } from "./lib/router";
import App from "./App";
import { CeiaProvider } from "./store/ceia";
import { PrefsProvider } from "./store/prefs";
import { AuthProvider } from "./lib/auth";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <HashRouter>
      <PrefsProvider>
        <AuthProvider>
          <CeiaProvider>
            <App />
          </CeiaProvider>
        </AuthProvider>
      </PrefsProvider>
    </HashRouter>
  </React.StrictMode>,
);
