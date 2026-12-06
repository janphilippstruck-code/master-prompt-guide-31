import { createFileRoute } from "@tanstack/react-router";
import coursePage from "../content/strecke.html?raw";

const html = () =>
  new Response(coursePage, { headers: { "content-type": "text/html; charset=utf-8" } });

// Serves the existing static photo map (src/content/strecke.html) as a regular file route.
export const Route = createFileRoute("/strecke")({
  server: {
    handlers: {
      GET: html,
      HEAD: () => new Response(null, { headers: { "content-type": "text/html; charset=utf-8" } }),
    },
  },
});
