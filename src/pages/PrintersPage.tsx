import { useState, useEffect, useMemo, useCallback, useDeferredValue } from "react";
import { PrinterCard } from "@/components/PrinterCard";
import { SearchBar } from "@/components/SearchBar";
import { SocketStatus } from "@/components/SocketStatus";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Download, GripVertical, ListOrdered, Plus, Printer as PrinterIcon } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PrinterFormDialog } from "@/components/admin/PrinterFormDialog";
import { DragDropContext, Droppable, Draggable, DropResult } from "react-beautiful-dnd";
import { PrinterOrderSheet } from "@/components/admin/PrinterOrderSheet";
import { useAdmin } from "@/hooks/use-admin";

import { Tables } from "@/integrations/supabase/types";
export type Printer = Tables<'impressoras'>;

const PrintersPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedPrinterForEdit, setSelectedPrinterForEdit] = useState<Printer | null>(null);
  const [isDragModeActive, setIsDragModeActive] = useState(false);
  const [showDownloadAllButton, setShowDownloadAll] = useState(true);
  const [orderSheetOpen, setOrderSheetOpen] = useState(false);

  const queryClient = useQueryClient();
  const { isAdmin } = useAdmin();

  const { data: printers, isLoading: loadingPrinters } = useQuery<Printer[]>({
    queryKey: ["printers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('impressoras')
        .select('*')
        .eq('ativo', true)
        .order('ordem', { ascending: true });

      if (error) throw error;
      return data || [];
    },
  });

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY < 50) {
        setShowDownloadAll(true);
      } else {
        setShowDownloadAll(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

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

  // Função onDragEnd agora pode receber um DropResult (do grid principal) ou uma lista reordenada (do sheet)
  const onDragEnd = async (result: DropResult | null, reorderedList?: Printer[]) => {
    let finalPrinters: Printer[] = [];

    if (reorderedList) {
      // Se veio do PrinterOrderSheet, já é a lista reordenada
      finalPrinters = reorderedList;
    } else if (result && printers) {
      // Se veio do DragDropContext principal
      if (!result.destination) {
        return;
      }
      const reordered = Array.from(printers);
      const [removed] = reordered.splice(result.source.index, 1);
      reordered.splice(result.destination.index, 0, removed);
      finalPrinters = reordered;
    } else {
      return; // Nada para fazer
    }

    queryClient.setQueryData(["printers"], finalPrinters); // Otimistic update

    try {
      for (let i = 0; i < finalPrinters.length; i++) {
        const printer = finalPrinters[i];
        const { error } = await supabase
          .from('impressoras')
          .update({ ordem: i })
          .eq('id', printer.id);

        if (error) throw error;
      }

      toast.success("Ordem atualizada", {
        description: "A ordem das impressoras foi salva com sucesso",
      });
      queryClient.invalidateQueries({ queryKey: ["printers"] });
    } catch (error: any) {
      console.error('Erro ao reordenar impressoras:', error);
      toast.error("Erro ao reordenar", {
        description: error.message || "Ocorreu um erro ao reordenar as impressoras",
      });
      queryClient.invalidateQueries({ queryKey: ["printers"] }); // Reverter em caso de erro
    }
  };

  const deferredSearch = useDeferredValue(searchTerm);
  const filteredPrinters = useMemo(() => {
    const term = deferredSearch.toLowerCase();
    return (printers ?? []).filter((p) => p.nome.toLowerCase().includes(term));
  }, [printers, deferredSearch]);

  return (
    <div className="px-6 md:px-10 py-8">
      <header className="sticky top-0 z-30 -mx-6 md:-mx-10 mb-8 px-6 md:px-10 py-5 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[11px] font-display uppercase tracking-[0.2em] text-muted-foreground mb-1">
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
              <Button variant="outline" size="sm" className="rounded-xl flex items-center gap-2">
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
                  className="rounded-xl"
                  onClick={() => setOrderSheetOpen(true)}
                  title="Reordenar impressoras (lista)"
                >
                  <ListOrdered className="w-4 h-4" />
                </Button>
                <Button
                  variant={isDragModeActive ? "default" : "outline"}
                  size="icon"
                  className="rounded-xl"
                  onClick={() => setIsDragModeActive(prev => !prev)}
                  title={isDragModeActive ? "Desativar modo de arrastar" : "Ativar modo de arrastar para reordenar"}
                >
                  <GripVertical className="w-4 h-4" />
                </Button>
                <Button
                  className="rounded-xl flex items-center gap-2"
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
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Carregando impressoras...</p>
          </div>
        ) : (
          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="printers-list">
              {(provided) => (
                <div
                  className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 max-w-7xl mx-auto printers-droppable-area"
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                >
                  {filteredPrinters.map((printer, index) => (
                    <Draggable 
                      key={printer.id} 
                      draggableId={printer.id} 
                      index={index} 
                      isDragDisabled={!isDragModeActive}
                    >
                      {(provided, snapshot) => (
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
                          onDelete={isAdmin ? handleDeletePrinter : undefined}
                          innerRef={provided.innerRef}
                          draggableProps={provided.draggableProps}
                          dragHandleProps={isDragModeActive ? provided.dragHandleProps : {}}
                          isDragModeActive={isDragModeActive}
                          isDragging={snapshot.isDragging}
                          imageUrl={printer.imagem_url || undefined}
                        />
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                  {filteredPrinters.length === 0 && searchTerm && (
                    <div className="col-span-full text-center py-8">
                      <p className="text-muted-foreground">Nenhuma impressora encontrada para "{searchTerm}"</p>
                    </div>
                  )}
                  {printers?.length === 0 && !loadingPrinters && (
                    <div className="col-span-full text-center py-8">
                      <p className="text-muted-foreground">Nenhuma impressora cadastrada ainda.</p>
                    </div>
                  )}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        )}
      </div>

      {/* Printer Edit Dialog */}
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

      {/* Printer Order Sheet */}
      <PrinterOrderSheet
        open={orderSheetOpen}
        onOpenChange={setOrderSheetOpen}
        printers={printers || []}
        onOrderChange={onDragEnd} // Passa a função de reordenação
        isLoading={loadingPrinters}
      />
    </div>
  );
};

export default PrintersPage;