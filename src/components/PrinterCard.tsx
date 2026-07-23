import { memo, useCallback, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Edit, GripVertical, Play, Printer as PrinterIconPlaceholder } from "lucide-react";
import { convertToEmbedUrl, extractYouTubeVideoId } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface PrinterCardProps {
  name: string;
  videoUrl: string;
  downloadUrl: string;
  networkConnection: boolean;
  recommendedWindows: string;
  id: string;
  isAdmin: boolean;
  onEdit: (printerId: string) => void;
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

  return (
    <Card
      className={cn(
        `group overflow-hidden bg-card/80 backdrop-blur-sm border-border/20 shadow-elegant relative transition-smooth will-change-transform`,
        isDragging ? "border-primary shadow-glow z-[100] rotate-3 scale-105" : "hover:scale-[1.02]",
        isDragModeActive && "cursor-grab"
      )}
      ref={innerRef}
      {...draggableProps}
      {...(isDragModeActive ? dragHandleProps : {})}
    >
      {isAdmin && (
        <div className="absolute top-2 right-2 flex gap-1 z-10">
          {isDragModeActive && (
            <div
              className={cn(
                "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium",
                "h-8 w-8 bg-background/80 hover:bg-background cursor-grab"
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
            className="bg-background/80 hover:bg-background"
            title="Editar impressora"
          >
            <Edit className="w-4 h-4" />
          </Button>
        </div>
      )}
      <CardContent className="p-0">
        <div className="aspect-video overflow-hidden printer-media-wrapper bg-muted">
          {videoUrl && videoActive ? (
            <iframe
              src={`${convertToEmbedUrl(videoUrl)}?autoplay=1&rel=0`}
              title={`${name} - Configuração e Funcionamento`}
              className="w-full h-full rounded-t-lg"
              frameBorder="0"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : thumbnail ? (
            <button
              type="button"
              onClick={videoUrl ? handlePlay : undefined}
              className="relative w-full h-full block group/thumb"
              aria-label={videoUrl ? `Reproduzir vídeo de ${name}` : name}
            >
              <img
                src={thumbnail}
                alt={name}
                loading="lazy"
                decoding="async"
                width={480}
                height={270}
                className="w-full h-full object-cover rounded-t-lg"
              />
              {videoUrl && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover/thumb:bg-black/30 transition-colors">
                  <span className="rounded-full bg-primary/90 p-4 shadow-elegant">
                    <Play className="w-6 h-6 text-primary-foreground fill-current" />
                  </span>
                </span>
              )}
            </button>
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center rounded-t-lg">
              <PrinterIconPlaceholder className="w-12 h-12 text-muted-foreground" />
            </div>
          )}
        </div>
        <div className="p-6">
          <h3 className="text-lg font-semibold mb-4 text-foreground">{name}</h3>
          <Button
            onClick={handleDownload}
            className="w-full bg-gradient-primary hover:opacity-90 transition-smooth shadow-elegant mb-4"
            size="lg"
          >
            <Download className="w-4 h-4 mr-2" />
            Download Driver
          </Button>

          <div className="text-sm text-muted-foreground">
            <strong>Windows recomendado:</strong> {recommendedWindows}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export const PrinterCard = memo(PrinterCardComponent);
