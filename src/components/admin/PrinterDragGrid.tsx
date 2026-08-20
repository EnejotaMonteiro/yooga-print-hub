import { DragDropContext, Droppable, Draggable, DropResult } from "react-beautiful-dnd";
import { PrinterCard } from "@/components/PrinterCard";
import type { Tables } from "@/integrations/supabase/types";

type Printer = Tables<"impressoras">;

interface PrinterDragGridProps {
  printers: Printer[];
  onDragEnd: (result: DropResult) => void;
  onEdit: (printerId: string) => void;
  onDelete: (printerId: string) => void;
}

export const PrinterDragGrid = ({ printers, onDragEnd, onEdit, onDelete }: PrinterDragGridProps) => (
  <DragDropContext onDragEnd={onDragEnd}>
    <Droppable droppableId="printers-list">
      {(provided) => (
        <div
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 max-w-7xl mx-auto"
          {...provided.droppableProps}
          ref={provided.innerRef}
        >
          {printers.map((printer, index) => (
            <Draggable key={printer.id} draggableId={printer.id} index={index}>
              {(dragProvided, snapshot) => (
                <PrinterCard
                  id={printer.id}
                  name={printer.nome}
                  videoUrl={printer.video_url}
                  downloadUrl={printer.download_url}
                  networkConnection={printer.conexao_rede}
                  recommendedWindows={printer.windows_recomendado}
                  isAdmin
                  onEdit={onEdit}
                  onDelete={onDelete}
                  innerRef={dragProvided.innerRef}
                  draggableProps={dragProvided.draggableProps}
                  dragHandleProps={dragProvided.dragHandleProps}
                  isDragModeActive
                  isDragging={snapshot.isDragging}
                  imageUrl={printer.imagem_url || undefined}
                />
              )}
            </Draggable>
          ))}
          {provided.placeholder}
        </div>
      )}
    </Droppable>
  </DragDropContext>
);

export default PrinterDragGrid;
