import { lazy, Suspense } from "react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Outlet, useLocation } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { Sidebar } from "./components/Sidebar";
import { HiddenInfoProvider } from "./contexts/HiddenInfoContext";
import { AppModeProvider } from "./contexts/AppModeContext";
import { ScrollArea } from "./components/ui/scroll-area";

// Retries a dynamic import once after a hard reload when the chunk is missing
// (happens when the browser holds a stale build's asset manifest).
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
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
});

const PageFallback = () => (
  <div className="flex items-center justify-center h-full py-16">
    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
  </div>
);

// Layout component for pages with sidebar
const LayoutWithSidebar = () => {
  const location = useLocation();
  const isAIChatPage = location.pathname === "/ai-chat";

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 pl-20 h-screen overflow-hidden">
        {isAIChatPage ? (
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        ) : (
          <ScrollArea className="h-full">
            <Suspense fallback={<PageFallback />}>
              <Outlet />
            </Suspense>
          </ScrollArea>
        )}
      </main>
    </div>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="dark" attribute="class" enableSystem={false}>
      <TooltipProvider>
        <Sonner />
        <BrowserRouter>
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
