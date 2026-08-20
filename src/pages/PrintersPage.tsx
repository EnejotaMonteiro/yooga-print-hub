import { useState, useMemo, useCallback, useDeferredValue, lazy, Suspense } from "react";
import { PrinterCard } from "@/components/PrinterCard";
import { SearchBar } from "@/components/SearchBar";
import { SocketStatus } from "@/components/SocketStatus";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Download, GripVertical, ListOrdered, Plus, Printer as PrinterIcon } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { DropResult } from "react-beautiful-dnd";

import { Tables } from "@/integrations/supabase/types";
import { useAdmin } from "@/hooks/use-admin";
export type Printer = Tables<'impressoras'>;

const PrinterDragGrid = lazy(() => import("@/components/admin/PrinterDragGrid"));
const PrinterFormDialog = lazy(() =>
  import("@/components/admin/PrinterFormDialog").then((m) => ({ default: m.PrinterFormDialog }))
);
const PrinterOrderSheet = lazy(() =>
  import("@/components/admin/PrinterOrderSheet").then((m) => ({ default: m.PrinterOrderSheet }))
);

const PrintersPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedPrinterForEdit, setSelectedPrinterForEdit] = useState<Printer | null>(null);
  const [isDragModeActive, setIsDragModeActive] = useState(false);
  const [orderSheetOpen, setOrderSheetOpen] = useState(false);
  const { isAdmin } = useAdmin();

  const queryClient = useQueryClient();

  const { data: printers, isLoading: loadingPrinters } = useQuery<Printer[]>({
    queryKey: ["printers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('impressoras')
        .select('id, nome, video_url, download_url, conexao_rede, windows_recomendado, imagem_url, ordem, ativo')
        .eq('ativo', true)
        .order('ordem', { ascending: true });

      if (error) throw error;
      return (data || []) as Printer[];
    },
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
  });

  const handleEditPrinter = useCallback((printerId: string) => {
    const printerToEdit = printers?.find(p => p.id === printerId);
    if (printerToEdit) {
      setSelectedPrinterForEdit(printerToEdit);
      setEditDialogOpen(true);
    }
  }, [printers]);

  const handleDeletePrinter = useCallback(async (printerId: string) => {
    const { error } = await supabase.from("impressoras").delete().eq("id", printerId);
    if (error) {
      console.error("Erro ao excluir impressora:", error);
      toast.error("Erro ao excluir impressora");
      return;
    }
    toast.success("Impressora excluída");
    queryClient.invalidateQueries({ queryKey: ["printers"] });
  }, [queryClient]);

  const persistOrder = useCallback(async (finalPrinters: Printer[]) => {
    queryClient.setQueryData(["printers"], finalPrinters);
    try {
      await Promise.all(
        finalPrinters.map((printer, i) =>
          supabase.from('impressoras').update({ ordem: i }).eq('id', printer.id)
        )
      );
      toast.success("Ordem atualizada");
      queryClient.invalidateQueries({ queryKey: ["printers"] });
    } catch (error: any) {
      console.error('Erro ao reordenar impressoras:', error);
      toast.error("Erro ao reordenar", { description: error?.message });
      queryClient.invalidateQueries({ queryKey: ["printers"] });
    }
  }, [queryClient]);

  const onDragEnd = useCallback((result: DropResult | null, reorderedList?: Printer[]) => {
    if (reorderedList) return persistOrder(reorderedList);
    if (!result?.destination || !printers) return;
    const reordered = Array.from(printers);
    const [removed] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, removed);
    return persistOrder(reordered);
  }, [printers, persistOrder]);

  const deferredSearch = useDeferredValue(searchTerm);
  const filteredPrinters = useMemo(() => {
    const term = deferredSearch.toLowerCase();
    return (printers ?? []).filter((p) => p.nome.toLowerCase().includes(term));
  }, [printers, deferredSearch]);

  return (
    <div className="px-6 md:px-10 py-8">
      <header className="mb-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
              YooPrint / Drivers
            </p>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-3">
              <PrinterIcon className="h-6 w-6 text-primary" />
              Impressoras
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="w-full sm:w-64">
              <SearchBar searchTerm={searchTerm} onSearchChange={setSearchTerm} />
            </div>
            <a
              href="https://drive.google.com/drive/folders/1-pro0D_-06g22xL_1o2N5UAMCGiRAEol?usp=drive_link"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline" size="sm" className="rounded-lg flex items-center gap-2">
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Download Todos</span>
              </Button>
            </a>
            <SocketStatus />
            {isAdmin && (
              <>
                <Button
                  variant="outline"
                  size="icon"
                  className="rounded-lg"
                  onClick={() => setOrderSheetOpen(true)}
                  title="Reordenar impressoras (lista)"
                >
                  <ListOrdered className="w-4 h-4" />
                </Button>
                <Button
                  variant={isDragModeActive ? "default" : "outline"}
                  size="icon"
                  className="rounded-lg"
                  onClick={() => setIsDragModeActive(prev => !prev)}
                  title={isDragModeActive ? "Desativar modo de arrastar" : "Ativar modo de arrastar para reordenar"}
                >
                  <GripVertical className="w-4 h-4" />
                </Button>
                <Button
                  className="rounded-lg flex items-center gap-2"
                  onClick={() => {
                    setSelectedPrinterForEdit(null);
                    setEditDialogOpen(true);
                  }}
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">Adicionar</span>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Printers Grid */}
      <div className="pb-16">
        {loadingPrinters ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-border bg-card overflow-hidden">
                <div className="aspect-video bg-muted/50 animate-pulse" />
                <div className="p-5 space-y-3">
                  <div className="h-4 w-2/3 bg-muted/50 rounded animate-pulse" />
                  <div className="h-3 w-1/2 bg-muted/40 rounded animate-pulse" />
                  <div className="h-10 w-full bg-muted/40 rounded-lg animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : isAdmin && isDragModeActive ? (
          <Suspense fallback={null}>
            <PrinterDragGrid
              printers={filteredPrinters}
              onDragEnd={onDragEnd}
              onEdit={handleEditPrinter}
              onDelete={handleDeletePrinter}
            />
          </Suspense>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {filteredPrinters.map((printer) => (
              <PrinterCard
                key={printer.id}
                id={printer.id}
                name={printer.nome}
                videoUrl={printer.video_url}
                downloadUrl={printer.download_url}
                networkConnection={printer.conexao_rede}
                recommendedWindows={printer.windows_recomendado}
                isAdmin={isAdmin}
                onEdit={handleEditPrinter}
                onDelete={handleDeletePrinter}
                isDragModeActive={false}
                imageUrl={printer.imagem_url || undefined}
              />
            ))}
            {filteredPrinters.length === 0 && searchTerm && (
              <div className="col-span-full text-center py-8">
                <p className="text-muted-foreground">Nenhuma impressora encontrada para "{searchTerm}"</p>
              </div>
            )}
            {printers?.length === 0 && (
              <div className="col-span-full text-center py-8">
                <p className="text-muted-foreground">Nenhuma impressora cadastrada ainda.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {isAdmin && editDialogOpen && (
        <Suspense fallback={null}>
          <PrinterFormDialog
            open={editDialogOpen}
            onOpenChange={setEditDialogOpen}
            printer={selectedPrinterForEdit}
            onSuccess={() => {
              queryClient.invalidateQueries({ queryKey: ["printers"] });
              setEditDialogOpen(false);
              setSelectedPrinterForEdit(null);
            }}
          />
        </Suspense>
      )}

      {isAdmin && orderSheetOpen && (
        <Suspense fallback={null}>
          <PrinterOrderSheet
            open={orderSheetOpen}
            onOpenChange={setOrderSheetOpen}
            printers={printers || []}
            onOrderChange={onDragEnd}
            isLoading={loadingPrinters}
          />
        </Suspense>
      )}
    </div>
  );
};

export default PrintersPage;
