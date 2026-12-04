import { useEffect, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Seo } from "./components/Seo";
import { parsePath } from "./i18n";
import { Guide } from "./pages/Guide";
import { Home } from "./pages/Home";
import { Legal } from "./pages/Legal";
import { NotFound } from "./pages/NotFound";
import { Support } from "./pages/Support";

/** React Router v7 behaviour now, which also silences its upgrade warnings. */
export const routerFuture = { v7_startTransition: true, v7_relativeSplatPath: true };

/** One entry per page of `pages` (src/i18n), the same in every language prefix. */
const routes: Record<string, ReactNode> = {
  "/": <Home />,
  "/guide": <Guide />,
  "/support": <Support />,
  "/privacy": <Legal page="privacy" />,
  "/terms": <Legal page="terms" />,
};

/** New page starts at the top (a language switch keeps the place); in-page links (#sources) scroll to their section. */
function ScrollToTop({ page }: { page: string }) {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [page, hash]);
  return null;
}

export function App() {
  const { page } = parsePath(useLocation().pathname);
  return (
    <Layout>
      <ScrollToTop page={page} />
      <Seo />
      {routes[page] ?? <NotFound />}
    </Layout>
  );
}
