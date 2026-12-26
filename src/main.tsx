import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import type { Backend } from "./backend";
import "./index.css";

async function loadBackend(): Promise<Backend> {
  // DEV は本番ビルドで false に置き換わり、架空データのコードは公開版に入らない
  if (import.meta.env.DEV && import.meta.env.MODE === "demo") {
    return (await import("./dev/demoBackend")).createDemoBackend();
  }
  return (await import("./firebase/backend")).firebaseBackend;
}

const backend = await loadBackend();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App backend={backend} />
  </StrictMode>,
);
