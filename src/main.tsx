import {StrictMode} from "react";
import {createRoot} from "react-dom/client";

import "@/app/globals.css";
import {Dashboard} from "@/components/Dashboard";
import snapshotJson from "@/data/usage.json";
import {parseSnapshot} from "@/lib/dashboard";

const root = document.getElementById("root");
if (!root) throw new Error("Dashboard root is missing");

createRoot(root).render(
  <StrictMode>
    <Dashboard snapshot={parseSnapshot(snapshotJson)} />
  </StrictMode>,
);
