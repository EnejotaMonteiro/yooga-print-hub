import { useEffect, useState, type ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Book,
  BookOpen,
  Bot,
  FileText,
  GraduationCap,
  Home,
  Lightbulb,
  LogIn,
  LogOut,
  Menu,
  Printer,
  Scale,
  Shield,
  Wrench,
} from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { AppModeToggle } from "@/components/AppModeToggle";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAppMode } from "@/contexts/AppModeContext";
import { useAdmin } from "@/hooks/use-admin";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import fallbackLogo from "@/assets/yooga-logo.png";

const WIKI_URL = "https://wiki-suporte-yooga.notion.site/Impressoras-Configura-es-e-poss-veis-erros-1d6468d042e84ca88165b482df10b1da#1d6468d042e84ca88165b482df10b1da";

type NavigationItem = {
  to: string;
  icon: ReactNode;
  label: string;
  end?: boolean;
};

type SidebarLinkProps = NavigationItem & {
  mobile?: boolean;
  onNavigate?: () => void;
};

const SidebarLink = ({ to, icon, label, end, mobile, onNavigate }: SidebarLinkProps) => (
  <NavLink
    to={to}
    end={end}
    onClick={onNavigate}
    title={!mobile ? label : undefined}
    className={({ isActive }) =>
      cn(
        "flex h-11 items-center gap-3 rounded-xl border border-transparent text-sm font-medium transition-colors",
        mobile ? "justify-start px-3" : "justify-center px-0 lg:justify-start lg:px-3",
        isActive
          ? "border-primary/20 bg-primary/10 text-primary"
          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
      )
    }
  >
    <span className="flex h-8 w-8 shrink-0 items-center justify-center">{icon}</span>
    <span className={cn("truncate", mobile ? "inline" : "hidden lg:inline")}>{label}</span>
  </NavLink>
);

export const Sidebar = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAdmin();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isFiscalMode } = useAppMode();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const { data: siteConfig } = useQuery({
    queryKey: ["site-config"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("configuracao_site")
        .select("logo_full_url")
        .single();

      if (error && error.code !== "PGRST116") throw error;
      return data;
    },
    staleTime: 30 * 60_000,
    gcTime: 60 * 60_000,
  });

  const mainLogoSrc = siteConfig?.logo_full_url || fallbackLogo;
  const closeMobile = () => setMobileOpen(false);

  const navigationItems: NavigationItem[] = isFiscalMode
    ? [
        { to: "/", icon: <Home className="h-[18px] w-[18px]" />, label: "Página inicial", end: true },
        { to: "/fiscal-utilities", icon: <FileText className="h-[18px] w-[18px]" />, label: "Utilitários fiscais" },
        { to: "/fiscal-tutorials", icon: <GraduationCap className="h-[18px] w-[18px]" />, label: "Tutoriais fiscais" },
        { to: "/suggestions", icon: <Lightbulb className="h-[18px] w-[18px]" />, label: "Sugestões" },
      ]
    : [
        { to: "/", icon: <Home className="h-[18px] w-[18px]" />, label: "Página inicial", end: true },
        { to: "/printers", icon: <Printer className="h-[18px] w-[18px]" />, label: "Impressoras" },
        { to: "/scales", icon: <Scale className="h-[18px] w-[18px]" />, label: "Balanças" },
        { to: "/utilities", icon: <Wrench className="h-[18px] w-[18px]" />, label: "Utilitários" },
        { to: "/faq", icon: <BookOpen className="h-[18px] w-[18px]" />, label: "Dúvidas recorrentes" },
        { to: "/suggestions", icon: <Lightbulb className="h-[18px] w-[18px]" />, label: "Sugestões" },
      ];

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      closeMobile();
      toast.success("Você foi desconectado com sucesso");
      navigate("/login");
    } catch {
      toast.error("Não foi possível sair", { description: "Tente novamente." });
    } finally {
      queryClient.invalidateQueries({ queryKey: ["users-with-roles"] });
    }
  };

  const assistantLink = (mobile = false) => (
    <NavLink
      to="/ai-chat"
      onClick={mobile ? closeMobile : undefined}
      title={!mobile ? "Assistente Rogério" : undefined}
      className={({ isActive }) =>
        cn(
          "flex h-12 items-center gap-3 rounded-xl border border-primary/25 bg-primary/10 text-primary transition-colors hover:border-primary/45 hover:bg-primary/15",
          mobile ? "justify-start px-3" : "justify-center px-0 lg:justify-start lg:px-3",
          isActive && "border-primary/50 bg-primary/20"
        )
      }
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Bot className="h-[18px] w-[18px]" />
      </span>
      <span className={cn("flex-1 truncate text-sm font-semibold", mobile ? "inline" : "hidden lg:inline")}>
        Assistente Rogério
      </span>
      <span className={cn("rounded-md bg-primary/15 px-1.5 py-0.5 font-mono text-[10px] font-bold", mobile ? "inline" : "hidden lg:inline")}>
        IA
      </span>
    </NavLink>
  );

  const wikiLink = (mobile = false) => (
    <a
      href={WIKI_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={mobile ? closeMobile : undefined}
      title={!mobile ? (isFiscalMode ? "Wiki Fiscal" : "Wiki de Suporte") : undefined}
      className={cn(
        "flex h-11 items-center gap-3 rounded-xl text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        mobile ? "justify-start px-3" : "justify-center px-0 lg:justify-start lg:px-3"
      )}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center">
        <Book className="h-[18px] w-[18px]" />
      </span>
      <span className={cn("flex-1 truncate", mobile ? "inline" : "hidden lg:inline")}>
        {isFiscalMode ? "Wiki Fiscal" : "Wiki de Suporte"}
      </span>
      <ArrowUpRight className={cn("h-3.5 w-3.5", mobile ? "inline" : "hidden lg:inline")} />
    </a>
  );

  const accountActions = (mobile = false) => (
    <div className={cn("items-center gap-1", mobile ? "flex" : "grid grid-cols-2 lg:flex")}>
      <AppModeToggle />
      <ThemeToggle />
      {user ? (
        <>
          {isAdmin && (
            <Button
              onClick={() => {
                closeMobile();
                navigate("/admin");
              }}
              variant="ghost"
              size="icon"
              title="Painel administrativo"
              className="text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <Shield className="h-[18px] w-[18px]" />
            </Button>
          )}
          <Button
            onClick={handleLogout}
            variant="ghost"
            size="icon"
            title="Sair"
            className="text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <LogOut className="h-[18px] w-[18px]" />
          </Button>
        </>
      ) : (
        <Button
          onClick={() => {
            closeMobile();
            navigate("/login");
          }}
          variant="ghost"
          size="icon"
          title="Acesso administrativo"
          className="text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          <LogIn className="h-[18px] w-[18px]" />
        </Button>
      )}
    </div>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-20 flex-col border-r border-sidebar-border bg-sidebar md:flex lg:w-64">
        <NavLink to="/" className="flex h-24 shrink-0 items-center justify-center border-b border-sidebar-border px-5" aria-label="YooPrint — página inicial">
          <img src={mainLogoSrc} alt="Yooga Suporte" className="hidden max-h-11 max-w-[190px] object-contain lg:block" />
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-primary shadow-glow lg:hidden">
            <Printer className="h-5 w-5 text-primary-foreground" />
          </span>
        </NavLink>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 py-5">
          {assistantLink()}
          <p className="mb-2 mt-7 hidden px-3 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground lg:block">
            Navegação
          </p>
          <div className="my-3 h-px bg-sidebar-border lg:hidden" />
          <nav className="space-y-1" aria-label="Navegação principal">
            {navigationItems.map((item) => (
              <SidebarLink key={item.to} {...item} />
            ))}
            {wikiLink()}
          </nav>
        </div>

        <div className="shrink-0 border-t border-sidebar-border p-3">
          <div className="mb-3 hidden items-center gap-2 px-2 lg:flex">
            <span className="h-2 w-2 rounded-full bg-accent" />
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Área de trabalho</p>
              <p className="text-xs font-medium text-foreground">{isFiscalMode ? "Soluções fiscais" : "Impressoras e equipamentos"}</p>
            </div>
          </div>
          {accountActions()}
        </div>
      </aside>

      <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur-xl md:hidden">
        <NavLink to="/" className="flex items-center gap-3" aria-label="YooPrint — página inicial">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-primary">
            <Printer className="h-4 w-4 text-primary-foreground" />
          </span>
          <span>
            <span className="block text-sm font-bold leading-none">YooPrint</span>
            <span className="mt-1 block text-[10px] uppercase tracking-wider text-muted-foreground">Central de suporte</span>
          </span>
        </NavLink>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Abrir menu">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="flex w-[290px] flex-col border-sidebar-border bg-sidebar p-0">
            <SheetTitle className="sr-only">Menu de navegação</SheetTitle>
            <SheetDescription className="sr-only">Acesse as áreas da central de suporte.</SheetDescription>
            <div className="flex h-20 items-center border-b border-sidebar-border px-5">
              <img src={mainLogoSrc} alt="Yooga Suporte" className="max-h-10 max-w-[170px] object-contain" />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              {assistantLink(true)}
              <p className="mb-2 mt-6 px-3 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">Navegação</p>
              <nav className="space-y-1" aria-label="Navegação móvel">
                {navigationItems.map((item) => (
                  <SidebarLink key={item.to} {...item} mobile onNavigate={closeMobile} />
                ))}
                {wikiLink(true)}
              </nav>
            </div>
            <div className="border-t border-sidebar-border p-4">
              <p className="mb-3 text-xs text-muted-foreground">{isFiscalMode ? "Modo fiscal ativo" : "Modo impressoras ativo"}</p>
              {accountActions(true)}
            </div>
          </SheetContent>
        </Sheet>
      </header>
    </>
  );
};
