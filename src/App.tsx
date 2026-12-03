import { lazy, Suspense } from "react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Outlet, useLocation } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { Sidebar } from "./components/Sidebar";
import { HiddenInfoProvider } from "./contexts/HiddenInfoContext";
import { AppModeProvider } from "./contexts/AppModeContext";

// Recupera o app quando o navegador tenta abrir um arquivo de uma versão antiga.
const lazyWithReload = <T extends { default: React.ComponentType<any> }>(
  factory: () => Promise<T>,
  key: string
) =>
  lazy(async () => {
    const storageKey = `chunk-reload:${key}`;
    try {
      const mod = await factory();
      sessionStorage.removeItem(storageKey);
      return mod;
    } catch (error) {
      if (!sessionStorage.getItem(storageKey)) {
        sessionStorage.setItem(storageKey, "1");
        window.location.reload();
        return new Promise<T>(() => {});
      }
      throw error;
    }
  });

const Login = lazyWithReload(() => import("./pages/Login"), "Login");
const Admin = lazyWithReload(() => import("./pages/Admin"), "Admin");
const NotFound = lazyWithReload(() => import("./pages/NotFound"), "NotFound");
const HomePage = lazyWithReload(() => import("./pages/HomePage"), "HomePage");
const PrintersPage = lazyWithReload(() => import("./pages/PrintersPage"), "PrintersPage");
const FAQPage = lazyWithReload(() => import("./pages/FAQPage"), "FAQPage");
const SuggestionsPage = lazyWithReload(() => import("./pages/SuggestionsPage"), "SuggestionsPage");
const WikiPage = lazyWithReload(() => import("./pages/WikiPage"), "WikiPage");
const AIChatPage = lazyWithReload(() => import("./pages/AIChatPage"), "AIChatPage");
const UtilitiesPage = lazyWithReload(() => import("./pages/UtilitiesPage"), "UtilitiesPage");
const ScalesPage = lazyWithReload(() => import("./pages/ScalesPage"), "ScalesPage");
const FiscalUtilitiesPage = lazyWithReload(() => import("./pages/FiscalUtilitiesPage"), "FiscalUtilitiesPage");
const FiscalTutorialsPage = lazyWithReload(() => import("./pages/FiscalTutorialsPage"), "FiscalTutorialsPage");
const ResetPassword = lazyWithReload(() => import("./pages/ResetPassword"), "ResetPassword");

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60_000,
      gcTime: 30 * 60_000,
      refetchOnWindowFocus: false,
    },
  },
});

const PageFallback = () => (
  <div className="flex min-h-[280px] items-center justify-center" aria-label="Carregando página">
    <div className="flex items-center gap-3 rounded-full border border-border bg-card px-4 py-2 text-xs text-muted-foreground shadow-sm">
      <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
      Carregando
    </div>
  </div>
);

const LayoutWithSidebar = () => {
  const location = useLocation();
  const isAIChatPage = location.pathname === "/ai-chat";

  return (
    <div className="min-h-dvh bg-background">
      <Sidebar />
      <main className="flex h-dvh flex-col overflow-hidden pt-16 md:pl-20 md:pt-0 lg:pl-64">
        {isAIChatPage ? (
          <div className="flex min-h-0 flex-1 flex-col">
            <Suspense fallback={<PageFallback />}>
              <Outlet />
            </Suspense>
          </div>
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto">
            <Suspense fallback={<PageFallback />}>
              <Outlet />
            </Suspense>
          </div>
        )}
      </main>
    </div>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="light" attribute="class" enableSystem={false}>
      <TooltipProvider>
        <Sonner />
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <AppModeProvider>
            <HiddenInfoProvider>
              <Suspense fallback={<PageFallback />}>
                <Routes>
                  <Route path="/login" element={<Login />} />
                  <Route path="/admin" element={<Admin />} />
                  <Route path="/reset-password" element={<ResetPassword />} />

                  <Route element={<LayoutWithSidebar />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/printers" element={<PrintersPage />} />
                    <Route path="/faq" element={<FAQPage />} />
                    <Route path="/suggestions" element={<SuggestionsPage />} />
                    <Route path="/wiki" element={<WikiPage />} />
                    <Route path="/ai-chat" element={<AIChatPage />} />
                    <Route path="/utilities" element={<UtilitiesPage />} />
                    <Route path="/scales" element={<ScalesPage />} />
                    <Route path="/fiscal-utilities" element={<FiscalUtilitiesPage />} />
                    <Route path="/fiscal-tutorials" element={<FiscalTutorialsPage />} />
                  </Route>

                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </HiddenInfoProvider>
          </AppModeProvider>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
