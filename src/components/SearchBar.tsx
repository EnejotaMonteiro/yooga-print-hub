import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface SearchBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

export const SearchBar = ({ searchTerm, onSearchChange }: SearchBarProps) => {
  return (
    <div className="relative w-full">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
      <Input
        type="text"
        placeholder="Buscar impressoras..."
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        className="h-11 rounded-xl border-border bg-card pl-10 shadow-sm transition-smooth placeholder:text-muted-foreground/80 focus-visible:ring-primary/25"
      />
    </div>
  );
};
