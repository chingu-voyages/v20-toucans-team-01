import { useContext, useEffect } from "react";
import HeadContext from "../context/head-context";

export default function Head({ title }) {
  const fullTitle = title ? `${title} · Toucan Recipes` : "Toucan Recipes";
  const headContext = useContext(HeadContext);

  if (headContext) {
    headContext.title = fullTitle;
  }

  useEffect(() => {
    document.title = fullTitle;
  }, [fullTitle]);

  return null;
}
