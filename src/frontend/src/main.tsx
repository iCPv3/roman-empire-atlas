import "leaflet/dist/leaflet.css";
import { InternetIdentityProvider } from "@caffeineai/core-infrastructure";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import FastiViewer from "./FastiViewer";
import "./index.css";

BigInt.prototype.toJSON = function () {
  return this.toString();
};

declare global {
  interface BigInt {
    toJSON(): string;
  }
}

const queryClient = new QueryClient();

type View = "fasti" | "atlas";

function Root() {
  const [view, setView] = useState<View>("fasti");

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        background: "#0a0a0a",
      }}
    >
      {/* Tab Bar */}
      <div
        data-ocid="nav.tab_bar"
        style={{
          display: "flex",
          alignItems: "center",
          background: "#0a0a0a",
          borderBottom: "1px solid rgba(200,97,10,0.3)",
          flexShrink: 0,
          zIndex: 200,
          padding: "0 8px",
        }}
      >
        <button
          type="button"
          data-ocid="nav.fasti_tab"
          onClick={() => setView("fasti")}
          style={{
            background: "transparent",
            border: "none",
            borderBottom:
              view === "fasti" ? "2px solid #c8610a" : "2px solid transparent",
            color: view === "fasti" ? "#c8610a" : "#6a5040",
            padding: "8px 16px",
            fontSize: "0.72rem",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            cursor: "pointer",
            transition: "color 0.2s ease, border-color 0.2s ease",
            fontFamily: "General Sans, sans-serif",
          }}
        >
          📅 Fasti Calendar
        </button>
        <button
          type="button"
          data-ocid="nav.atlas_tab"
          onClick={() => setView("atlas")}
          style={{
            background: "transparent",
            border: "none",
            borderBottom:
              view === "atlas" ? "2px solid #c8610a" : "2px solid transparent",
            color: view === "atlas" ? "#c8610a" : "#6a5040",
            padding: "8px 16px",
            fontSize: "0.72rem",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            cursor: "pointer",
            transition: "color 0.2s ease, border-color 0.2s ease",
            fontFamily: "General Sans, sans-serif",
          }}
        >
          🗺 Roman Empire Atlas
        </button>
      </div>

      {/* Content */}
      <div
        style={{
          flex: 1,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {view === "fasti" ? <FastiViewer /> : <App />}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <InternetIdentityProvider>
      <Root />
    </InternetIdentityProvider>
  </QueryClientProvider>,
);
