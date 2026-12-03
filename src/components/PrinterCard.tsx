import { memo, useCallback, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Edit, GripVertical, Monitor, Play, Printer as PrinterIconPlaceholder, Trash2, Wifi } from "lucide-react";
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
  const [confirmOpen, setConfirmOpen] = useState(false);
  const youtubeId = videoUrl ? extractYouTubeVideoId(videoUrl) : null;
  const thumbnail = youtubeId ? `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg` : imageUrl;

  const handleDownload = useCallback(() => {
    if (!downloadUrl) return;
    window.open(downloadUrl, "_blank", "noopener,noreferrer");
  }, [downloadUrl]);

  const handleEdit = useCallback(() => onEdit(id), [onEdit, id]);
  const handlePlay = useCallback(() => setVideoActive(true), []);
  const handleConfirmDelete = useCallback(() => {
    onDelete?.(id);
    setConfirmOpen(false);
  }, [onDelete, id]);

  return (
    <Card
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-border/80 bg-card/70 shadow-sm",
        isDragging
          ? "z-50 rotate-1 scale-105 border-primary shadow-lg"
          : "transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-elegant",
        isDragModeActive && "cursor-grab"
      )}
      ref={innerRef}
      {...draggableProps}
      {...(isDragModeActive ? dragHandleProps : {})}
    >
      {isAdmin && (
        <div className="absolute right-3 top-3 z-20 flex items-center gap-1.5">
          {isDragModeActive && (
            <div
              className="inline-flex h-9 w-9 cursor-grab items-center justify-center rounded-xl border border-border bg-background/90 backdrop-blur"
              title="Arrastar para reordenar"
            >
              <GripVertical className="h-4 w-4" />
            </div>
          )}
          <Button
            variant="outline"
            size="icon"
            onClick={handleEdit}
            className="h-9 w-9 rounded-xl bg-background/90 backdrop-blur"
            title="Editar impressora"
          >
            <Edit className="h-4 w-4" />
          </Button>
          {onDelete && (
            <Button
              variant="outline"
              size="icon"
              onClick={() => setConfirmOpen(true)}
              className="h-9 w-9 rounded-xl bg-background/90 text-destructive backdrop-blur hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
              title="Excluir impressora"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      )}

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir impressora</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir “{name || "esta impressora"}”? Essa ação não pode ser desfeita.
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
        <div className="relative aspect-video overflow-hidden border-b border-border/60 bg-muted/40">
          {videoUrl && videoActive ? (
            <iframe
              src={`${convertToEmbedUrl(videoUrl)}?autoplay=1&rel=0`}
              title={`${name} — configuração e funcionamento`}
              className="h-full w-full"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : thumbnail ? (
            <button
              type="button"
              onClick={videoUrl ? handlePlay : undefined}
              className="relative block h-full w-full"
              aria-label={videoUrl ? `Reproduzir vídeo de ${name}` : name}
            >
              <img
                src={thumbnail}
                alt={name}
                loading="lazy"
                decoding="async"
                width={480}
                height={270}
                className="h-full w-full object-cover opacity-80 transition duration-300 group-hover:scale-[1.025] group-hover:opacity-100"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-background/55 to-transparent" />
              {videoUrl && (
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full border border-primary/30 bg-background/90 text-primary shadow-elegant backdrop-blur transition-all duration-200 group-hover:scale-105 group-hover:bg-primary group-hover:text-primary-foreground">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                </span>
              )}
              {videoUrl && (
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-lg border border-border/60 bg-background/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-foreground backdrop-blur">
                  <Play className="h-3 w-3 text-primary" />
                  Tutorial
                </span>
              )}
            </button>
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-secondary/50">
                <PrinterIconPlaceholder className="h-8 w-8 text-muted-foreground" />
              </span>
            </div>
          )}
        </div>

        <div className="p-5">
          <h3 className="mb-2 pr-1 text-lg font-semibold tracking-tight text-foreground">{name}</h3>
          <div className="mb-5 flex min-h-5 flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Monitor className="h-3.5 w-3.5" />
              {recommendedWindows || "Windows"}
            </span>
            {networkConnection && (
              <span className="inline-flex items-center gap-1.5 text-primary">
                <Wifi className="h-3.5 w-3.5" />
                Conexão em rede
              </span>
            )}
          </div>
          <Button
            onClick={handleDownload}
            disabled={!downloadUrl}
            className="h-11 w-full rounded-xl text-sm font-semibold"
          >
            <Download className="h-4 w-4" />
            Baixar driver
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export const PrinterCard = memo(PrinterCardComponent);
