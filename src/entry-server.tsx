import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import type { ReactNode } from "react";
import App from "./App";
import { lifeEvents } from "./data/lifeEvents";
export { routeMeta } from "./lib/routeMeta";

export const routes: string[] = [
  "/", "/framework", "/framework/a", "/framework/l", "/framework/i", "/framework/y",
  "/framework/adapt", "/about", "/services", "/events", "/news", "/contact", "/faq",
  "/readiness", "/where-should-i-live", "/am-i-ready-to-buy", "/tools", "/glossary",
  "/disclosures", "/privacy", "/blueview", "/free-plan", "/borrow-against-portfolio", "/aliya-plan",
  "/book",
  "/inquiry/confirmation",
  "/meet/lisa",
  "/meet/michael",
  ...lifeEvents.map((e) => `/life-events/${e.slug}`),
];

// Routes prerendered with <meta name="robots" content="noindex">.
export const noindexRoutes: string[] = ["/borrow-against-portfolio", "/aliya-plan", "/meet/lisa", "/meet/michael", "/inquiry/confirmation"];

// Routes prerendered but left out of sitemap.xml.
export const sitemapExcludeRoutes: string[] = ["/borrow-against-portfolio", "/aliya-plan", "/meet/lisa", "/meet/michael", "/inquiry/confirmation"];

export function render(url: string): string {
  const Router = ({ children }: { children: ReactNode }) => (
    <StaticRouter location={url}>{children}</StaticRouter>
  );
  return renderToString(<App Router={Router} />);
}
