import React from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";
import createCache from "@emotion/cache";
import { CacheProvider } from "@emotion/react";
import createEmotionServer from "@emotion/server/create-instance";
import { recipes } from "virtual:recipes-data";
import HeadContext from "./context/head-context";
import App from "./App";

export function getRoutes() {
  return ["/", ...recipes.map((recipe) => recipe.path), "/404"];
}

export function render(url) {
  const emotionCache = createCache({ key: "css" });
  const { extractCriticalToChunks, constructStyleTagsFromChunks } =
    createEmotionServer(emotionCache);
  const headContext = { title: "Toucan Recipes" };

  const html = renderToString(
    <React.StrictMode>
      <CacheProvider value={emotionCache}>
        <HeadContext.Provider value={headContext}>
          <StaticRouter location={url}>
            <App />
          </StaticRouter>
        </HeadContext.Provider>
      </CacheProvider>
    </React.StrictMode>,
  );

  const chunks = extractCriticalToChunks(html);
  const styleTags = constructStyleTagsFromChunks(chunks);

  return {
    html,
    title: headContext.title,
    styleTags,
  };
}
