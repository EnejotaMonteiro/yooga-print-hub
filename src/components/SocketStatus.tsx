import { Wifi, WifiOff } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { cn } from "@/lib/utils";

export const SocketStatus = () => {
  const { data: isOnline, isPending } = useQuery({
    queryKey: ["socket-status"],
    queryFn: async ({ signal }) => {
      const response = await fetch("https://socket-prod.yooga.com.br/", { signal });
      if (!response.ok) throw new Error("Socket indisponível");
      const data = await response.json();
      return data.message === "Socket server is up!";
    },
    staleTime: 30_000,
    refetchInterval: 60_000,
    retry: 1,
  });

  return (
    <div
      className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-card/60 px-3 text-xs font-medium text-muted-foreground"
      title="Status do servidor de impressão"
      aria-live="polite"
    >
      <span
        className={cn(
          "h-2 w-2 rounded-full",
          isPending ? "animate-pulse bg-muted-foreground" : isOnline ? "bg-success" : "bg-warning"
        )}
      />
      {isOnline ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
      <span>{isPending ? "Verificando socket" : isOnline ? "Socket online" : "Socket offline"}</span>
    </div>
  );
};
