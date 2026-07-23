import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LogOut, Plus, Home, Image, Wrench, Scale, FileText, GraduationCap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { PrintersList } from "@/components/admin/PrintersList";
import { PrinterFormDialog } from "@/components/admin/PrinterFormDialog";
import { UserRolesList } from "@/components/admin/UserRolesList";
import { TutorialsList } from "@/components/admin/TutorialsList";
import { TutorialFormDialog } from "@/components/admin/TutorialFormDialog";
import { SuggestionsList } from "@/components/admin/SuggestionsList";
import { LogoSettingsDialog } from "@/components/admin/LogoSettingsDialog";
import { UtilitiesList } from "@/components/admin/UtilitiesList";
import { UtilityFormDialog } from "@/components/admin/UtilityFormDialog";
import { ScaleProcessList } from "@/components/admin/ScaleProcessList";
import { ScaleProcessFormDialog } from "@/components/admin/ScaleProcessFormDialog";
import { FiscalUtilityFormDialog } from "@/components/admin/FiscalUtilityFormDialog";
import { FiscalTutorialFormDialog } from "@/components/admin/FiscalTutorialFormDialog";
import { useQueryClient } from "@tanstack/react-query";
import { useAdmin } from "@/hooks/use-admin";

const Admin = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAdmin, loading: adminLoading } = useAdmin();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [addPrinterDialogOpen, setAddPrinterDialogOpen] = useState(false);
  const [addTutorialDialogOpen, setAddTutorialDialogOpen] = useState(false);
  const [logoSettingsDialogOpen, setLogoSettingsDialogOpen] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        toast.error("Acesso negado", {
          description: "Você precisa estar logado para acessar esta área",
        });
        navigate("/login");
        return;
      }

      setUser(session.user);
      setLoading(false);
    };

    checkAuth();
  }, [navigate]);

  useEffect(() => {
    if (!loading && !adminLoading && user && !isAdmin) {
      toast.error("Acesso negado", {
        description: "Apenas administradores podem acessar esta área",
      });
      navigate("/");
    }
  }, [loading, adminLoading, user, isAdmin, navigate]);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      toast.success("Logout realizado", {
        description: "Você foi desconectado com sucesso"
      });
      navigate("/");
    } catch (error) {
      toast.error("Erro no logout", {
        description: "Tente novamente",
      });
    }
  };

  const handlePrinterSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["printers"] });
    queryClient.invalidateQueries({ queryKey: ["admin-printers"] });
    setAddPrinterDialogOpen(false);
  };

  const handleTutorialSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["tutorials"] });
    queryClient.invalidateQueries({ queryKey: ["admin-tutorials"] });
    setAddTutorialDialogOpen(false);
  };

  // Removido: const handleScaleProcessSuccess = () => { ... };

  const handleLogoSettingsSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["site-config"] });
    setLogoSettingsDialogOpen(false);
  };

  const getUsernameFromEmail = (email: string | undefined) => {
    return email ? email.split('@')[0] : 'Usuário';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  if (loading || adminLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card/60 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Painel Administrativo</h1>
              <p className="text-sm text-muted-foreground mt-1">Gerencie impressoras e configurações</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Logado como:</p>
                <p className="text-sm font-medium text-foreground">{getUsernameFromEmail(user?.email)}</p>
              </div>
              <Button
                onClick={() => navigate("/")}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <Home className="w-4 h-4" />
                Página Inicial
              </Button>
              <Button
                onClick={() => setLogoSettingsDialogOpen(true)}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <Image className="w-4 h-4" />
                Logos
              </Button>
              <Button
                onClick={handleLogout}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-6">
          {/* Gerenciar Impressoras */}
          <div className="bg-card rounded-lg p-6 shadow-elegant">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Gerenciar Impressoras</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Adicione, edite ou remova impressoras do catálogo
                </p>
              </div>
              <Button 
                className="flex items-center gap-2"
                onClick={() => setAddPrinterDialogOpen(true)}
              >
                <Plus className="w-4 h-4" />
                Adicionar Impressora
              </Button>
            </div>
            <PrintersList />
          </div>

          {/* Gerenciar Usuários */}
          <div className="bg-card rounded-lg p-6 shadow-elegant">
            <UserRolesList />
          </div>

          {/* Gerenciar Tutoriais */}
          <div className="bg-card rounded-lg p-6 shadow-elegant">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Gerenciar Tutoriais</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Adicione, edite ou remova tutoriais de dúvidas recorrentes
                </p>
              </div>
              <Button 
                className="flex items-center gap-2"
                onClick={() => setAddTutorialDialogOpen(true)}
              >
                <Plus className="w-4 h-4" />
                Adicionar Tutorial
              </Button>
            </div>
            <TutorialsList />
          </div>

          {/* Gerenciar Utilitários */}
          <div className="bg-card rounded-lg p-6 shadow-elegant">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Gerenciar Utilitários</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Edite ou remova utilitários para download
                </p>
              </div>
              {/* Removido o botão "Adicionar Utilitário" daqui */}
            </div>
            <UtilitiesList />
          </div>

          {/* Gerenciar Processos de Balanças */}
          <div className="bg-card rounded-lg p-6 shadow-elegant">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Gerenciar Processos de Balanças</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Adicione, edite ou remova processos de configuração de balanças
                </p>
              </div>
              {/* O botão "Adicionar Processo" foi movido para ScalesPage.tsx */}
            </div>
            <ScaleProcessList />
          </div>

          {/* Gerenciar Sugestões */}
          <div className="bg-card rounded-lg p-6 shadow-elegant">
            <SuggestionsList />
          </div>

          {/* === SEÇÃO FISCAL === */}
          <div className="border-t-4 border-primary pt-6 mt-6">
            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              <FileText className="h-6 w-6 text-primary" />
              Ambiente Fiscal
            </h2>

            {/* Gerenciar Utilitários Fiscais */}
            <div className="bg-card rounded-lg p-6 shadow-elegant mb-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Gerenciar Utilitários Fiscais</h2>
                  <p className="text-sm text-muted-foreground mt-1">Adicione, edite ou remova utilitários fiscais</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">Gerencie os utilitários fiscais diretamente na página de <a href="/fiscal-utilities" className="text-primary underline">Utilitários Fiscais</a>.</p>
            </div>

            {/* Gerenciar Tutoriais Fiscais */}
            <div className="bg-card rounded-lg p-6 shadow-elegant">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Gerenciar Tutoriais Fiscais</h2>
                  <p className="text-sm text-muted-foreground mt-1">Adicione, edite ou remova tutoriais fiscais</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">Gerencie os tutoriais fiscais diretamente na página de <a href="/fiscal-tutorials" className="text-primary underline">Tutoriais Fiscais</a>.</p>
            </div>
          </div>
        </div>
      </div>

      <PrinterFormDialog
        open={addPrinterDialogOpen}
        onOpenChange={setAddPrinterDialogOpen}
        onSuccess={handlePrinterSuccess}
      />

      <TutorialFormDialog
        open={addTutorialDialogOpen}
        onOpenChange={setAddTutorialDialogOpen}
        onSuccess={handleTutorialSuccess}
      />

      {/* O ScaleProcessFormDialog agora é gerenciado diretamente na ScalesPage para adição */}
      {/* <ScaleProcessFormDialog
        open={addScaleProcessDialogOpen}
        onOpenChange={setAddScaleProcessDialogOpen}
        onSuccess={handleScaleProcessSuccess}
      /> */}

      <LogoSettingsDialog
        open={logoSettingsDialogOpen}
        onOpenChange={setLogoSettingsDialogOpen}
        onSuccess={handleLogoSettingsSuccess}
      />
    </div>
  );
};

export default Admin;