import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { LeadModalProvider } from "@/components/funnel/LeadModalProvider";

// Blog (página principal)
import Blog from "./pages/Blog.tsx";

// Cursos
const InteligenciaEmocional = lazy(() => import("./pages/Index.tsx"));
const Cursos = lazy(() => import("./pages/Cursos.tsx"));

// Blog post individual
const BlogPost = lazy(() => import("./pages/BlogPost.tsx"));

// Otras páginas
const Auth = lazy(() => import("./pages/Auth.tsx"));
const Hola = lazy(() => import("./pages/Hola.tsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.tsx"));
const Privacy = lazy(() => import("./pages/Privacy.tsx"));
const CookieBannerEU = lazy(() => import("@/components/funnel/CookieBannerEU"));

const Toaster = lazy(() => import("@/components/ui/toaster").then(m => ({ default: m.Toaster })));
const Sonner = lazy(() => import("@/components/ui/sonner").then(m => ({ default: m.Toaster })));
const TooltipProvider = lazy(() =>
  import("@/components/ui/tooltip").then(m => ({ default: m.TooltipProvider })),
);
const NotFound = lazy(() => import("./pages/NotFound.tsx"));

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
  <QueryClientProvider client={queryClient}>
    <LeadModalProvider>
      <BrowserRouter>
        <Routes>
          {/* Blog como página principal */}
          <Route path="/" element={<Blog />} />
          <Route path="/blog/:slug" element={<Suspense fallback={null}><BlogPost /></Suspense>} />

          {/* Cursos */}
          <Route path="/cursos" element={<Suspense fallback={null}><Cursos /></Suspense>} />
          <Route path="/cursos/inteligencia-emocional" element={<Suspense fallback={null}><InteligenciaEmocional /></Suspense>} />

          {/* Otras páginas */}
          <Route path="/hola" element={<Suspense fallback={null}><Hola /></Suspense>} />
          <Route path="/auth" element={<Suspense fallback={null}><Auth /></Suspense>} />
          <Route path="/dashboard" element={<Suspense fallback={null}><Dashboard /></Suspense>} />
          <Route path="/privacidad" element={<Suspense fallback={null}><Privacy /></Suspense>} />

          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<Suspense fallback={null}><NotFound /></Suspense>} />
        </Routes>
        <Suspense fallback={null}><CookieBannerEU /></Suspense>
      </BrowserRouter>
      <Suspense fallback={null}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
        </TooltipProvider>
      </Suspense>
    </LeadModalProvider>
  </QueryClientProvider>
  </HelmetProvider>
);

export default App;
