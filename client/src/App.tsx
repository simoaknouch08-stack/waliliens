import { Toaster } from "@/components/ui/sonner";
import NotFound from "@/pages/NotFound";
import { lazy, Suspense } from "react";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";

const Admin = lazy(() => import("./pages/Admin"));
const Legal = lazy(() => import("./pages/Legal"));

function PageLoading() {
  return (
    <div className="grid min-h-screen place-items-center bg-[#02060A] font-display text-xs tracking-[0.3em] text-cyan-200" role="status">
      WALILIENS…
    </div>
  );
}

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/admin"}>
        <Suspense fallback={<PageLoading />}><Admin /></Suspense>
      </Route>
      <Route path={"/privacy"}>
        <Suspense fallback={<PageLoading />}><Legal kind="privacy" /></Suspense>
      </Route>
      <Route path={"/legal"}>
        <Suspense fallback={<PageLoading />}><Legal kind="legal" /></Suspense>
      </Route>
      <Route path={"/terms"}>
        <Suspense fallback={<PageLoading />}><Legal kind="terms" /></Suspense>
      </Route>
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <Toaster />
        <Router />
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
