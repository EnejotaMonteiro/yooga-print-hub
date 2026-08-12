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

const Login = lazy(() => import("./pages/Login"));
const Admin = lazy(() => import("./pages/Admin"));
const NotFound = lazy(() => import("./pages/NotFound"));
const HomePage = lazy(() => import("./pages/HomePage"));
const PrintersPage = lazy(() => import("./pages/PrintersPage"));
const FAQPage = lazy(() => import("./pages/FAQPage"));
const SuggestionsPage = lazy(() => import("./pages/SuggestionsPage"));
const WikiPage = lazy(() => import("./pages/WikiPage"));
const AIChatPage = lazy(() => import("./pages/AIChatPage"));
const UtilitiesPage = lazy(() => import("./pages/UtilitiesPage"));
const ScalesPage = lazy(() => import("./pages/ScalesPage"));
const FiscalUtilitiesPage = lazy(() => import("./pages/FiscalUtilitiesPage"));
const FiscalTutorialsPage = lazy(() => import("./pages/FiscalTutorialsPage"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));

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
