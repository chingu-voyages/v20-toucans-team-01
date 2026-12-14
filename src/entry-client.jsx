import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import createCache from "@emotion/cache";
import { CacheProvider } from "@emotion/react";
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/roboto-slab/400.css";
import "@fontsource/roboto-slab/700.css";
import "@fontsource/aleo/400.css";
import "@fontsource/aleo/600.css";
import "@fontsource/aleo/700.css";
import App from "./App";

function normalizeRoute(route) {
  if (!route || route === "/") {
    return "/";
  }
  const trimmed = route.replace(/\/+$/, "");
  if (trimmed === "/404.html") {
    return "/404";
  }
  return trimmed || "/";
}

const emotionCache = createCache({ key: "css" });

const rootEl = document.getElementById("root");
const app = (
  <React.StrictMode>
    <CacheProvider value={emotionCache}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </CacheProvider>
  </React.StrictMode>
);

const prerenderRoute = rootEl.dataset.prerenderRoute;
const canHydrate =
  Boolean(rootEl.firstElementChild) &&
  Boolean(prerenderRoute) &&
  normalizeRoute(prerenderRoute) === normalizeRoute(window.location.pathname);

if (canHydrate) {
  hydrateRoot(rootEl, app);
} else {
  createRoot(rootEl).render(app);
}
