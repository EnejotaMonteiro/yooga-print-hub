import { memo, useCallback, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Edit, GripVertical, Play, Printer as PrinterIconPlaceholder, Trash2 } from "lucide-react";
import { convertToEmbedUrl, extractYouTubeVideoId } from "@/lib/utils";
import { cn } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface PrinterCardProps {
  name: string;
  videoUrl: string;
  downloadUrl: string;
  networkConnection: boolean;
  recommendedWindows: string;
  id: string;
  isAdmin: boolean;
  onEdit: (printerId: string) => void;
  onDelete?: (printerId: string) => void;
  imageUrl?: string;

  innerRef?: (element: HTMLElement | null) => void;
  draggableProps?: any;
  dragHandleProps?: any;
  isDragModeActive: boolean;
  isDragging?: boolean;
}

const PrinterCardComponent = ({
  name,
  videoUrl,
  downloadUrl,
  networkConnection,
  recommendedWindows,
  id,
  isAdmin,
  onEdit,
  onDelete,
  imageUrl,
  innerRef,
  draggableProps,
  dragHandleProps,
  isDragModeActive,
  isDragging,
}: PrinterCardProps) => {
  const [videoActive, setVideoActive] = useState(false);
  const youtubeId = videoUrl ? extractYouTubeVideoId(videoUrl) : null;
  const thumbnail = youtubeId
    ? `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`
    : imageUrl;

  const handleDownload = useCallback(() => {
    window.open(downloadUrl, "_blank", "noopener,noreferrer");
  }, [downloadUrl]);

  const handleEdit = useCallback(() => onEdit(id), [onEdit, id]);
  const handlePlay = useCallback(() => setVideoActive(true), []);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const handleConfirmDelete = useCallback(() => {
    onDelete?.(id);
    setConfirmOpen(false);
  }, [onDelete, id]);

  return (
    <Card
      className={cn(
        `group overflow-hidden bg-card border-border rounded-2xl shadow-elegant relative transition-smooth will-change-transform`,
        isDragging
          ? "border-primary shadow-glow z-[100] rotate-2 scale-105"
          : "hover:border-primary/50 hover:-translate-y-1 hover:shadow-glow",
        isDragModeActive && "cursor-grab"
      )}
      ref={innerRef}
      {...draggableProps}
      {...(isDragModeActive ? dragHandleProps : {})}
    >
      {isAdmin && (
        <div className="absolute top-2 right-2 flex gap-1 z-20">
          {isDragModeActive && (
            <div
              className={cn(
                "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium",
                "h-8 w-8 bg-background/70 backdrop-blur-sm border border-border cursor-grab"
              )}
              title="Arrastar para reordenar"
            >
              <GripVertical className="w-4 h-4" />
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleEdit}
            className="h-8 w-8 bg-background/70 backdrop-blur-sm border border-border hover:bg-background"
            title="Editar impressora"
          >
            <Edit className="w-4 h-4" />
          </Button>
          {onDelete && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setConfirmOpen(true)}
              className="h-8 w-8 bg-background/70 backdrop-blur-sm border border-border text-destructive hover:bg-destructive hover:text-destructive-foreground"
              title="Excluir impressora"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      )}

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir impressora</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir "{name || "esta impressora"}"? Essa ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <CardContent className="p-0">
        <div className="relative aspect-video overflow-hidden printer-media-wrapper bg-secondary/40">
          {videoUrl && videoActive ? (
            <iframe
              src={`${convertToEmbedUrl(videoUrl)}?autoplay=1&rel=0`}
              title={`${name} - Configuração e Funcionamento`}
              className="w-full h-full"
              frameBorder="0"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : thumbnail ? (
            <button
              type="button"
              onClick={videoUrl ? handlePlay : undefined}
              className="relative w-full h-full block"
              aria-label={videoUrl ? `Reproduzir vídeo de ${name}` : name}
            >
              <img
                src={thumbnail}
                alt={name}
                loading="lazy"
                decoding="async"
                width={480}
                height={270}
                className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent" />
              {videoUrl && (
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="rounded-full bg-primary/90 p-4 shadow-glow scale-90 group-hover:scale-100 transition-transform duration-300">
                    <Play className="w-5 h-5 text-primary-foreground fill-current" />
                  </span>
                </span>
              )}
              {videoUrl && (
                <span className="absolute top-3 left-3 px-2 py-1 rounded-md bg-primary/15 border border-primary/30 text-primary text-[10px] font-display font-bold uppercase tracking-widest">
                  Tutorial
                </span>
              )}
            </button>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <PrinterIconPlaceholder className="w-14 h-14 text-border" />
            </div>
          )}
        </div>
        <div className="p-6">
          <h3 className="font-display font-bold text-base text-foreground mb-1">{name}</h3>
          <p className="text-xs text-muted-foreground mb-5">
            Windows recomendado:{" "}
            <span className="text-foreground/80">{recommendedWindows}</span>
            {networkConnection && <span className="text-primary"> · Rede</span>}
          </p>
          <Button
            onClick={handleDownload}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl font-bold text-xs uppercase tracking-wider transition-smooth"
            size="lg"
          >
            <Download className="w-4 h-4 mr-2" />
            Download Driver
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};


export const PrinterCard = memo(PrinterCardComponent);
