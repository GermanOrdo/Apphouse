import { Plus, ListTodo, X, Hash } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

interface SidebarProps {
  onSelectCategory: (id: string | null) => void;
  selectedCategoryId: string | null;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ onSelectCategory, selectedCategoryId, isMobileOpen, onCloseMobile }: SidebarProps) {
  const { categories, items } = useStore();

  const sortedCategories = [...categories].sort((a, b) => a.order - b.order);

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden animate-in fade-in"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Content */}
      <aside className={cn(
        "fixed md:sticky top-0 left-0 h-[100dvh] w-72 bg-card border-r border-border shadow-xl md:shadow-none z-50 flex flex-col transition-transform duration-300 ease-out",
        isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        <div className="p-4 md:p-6 border-b border-border/50 flex items-center justify-between">
          <h2 className="font-display font-bold text-xl text-foreground flex items-center gap-2">
            <ListTodo className="w-5 h-5 text-primary" />
            Tus Listas
          </h2>
          <button onClick={onCloseMobile} className="p-2 md:hidden hover:bg-muted rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <button
            onClick={() => {
              onSelectCategory(null);
              onCloseMobile();
            }}
            className={cn(
              "w-full text-left px-4 py-3 rounded-xl transition-all duration-200 font-medium text-sm flex items-center gap-3",
              selectedCategoryId === null 
                ? "bg-primary/10 text-primary" 
                : "hover:bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            <div className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center bg-background border shadow-sm",
              selectedCategoryId === null && "border-primary/30 text-primary"
            )}>
              💬
            </div>
            Chat General
          </button>

          <div className="pt-4 pb-2">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider px-2">Categorías</h3>
          </div>

          {sortedCategories.map(category => {
            const catItems = items.filter(i => i.categoryId === category.id);
            const pendingCount = catItems.filter(i => !i.completed).length;

            return (
              <button
                key={category.id}
                onClick={() => {
                  onSelectCategory(category.id);
                  onCloseMobile();
                }}
                className={cn(
                  "w-full text-left px-4 py-3 rounded-xl transition-all duration-200 group relative flex items-center gap-3",
                  selectedCategoryId === category.id
                    ? "bg-muted text-foreground shadow-sm ring-1 ring-border"
                    : "hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                )}
              >
                <div 
                  className="w-8 h-8 rounded-lg flex items-center justify-center shadow-sm"
                  style={{ backgroundColor: `${category.color}20`, color: category.color }}
                >
                  <Hash className="w-4 h-4" />
                </div>
                
                <span className="font-medium flex-1 truncate">{category.name}</span>
                
                {pendingCount > 0 && (
                  <span 
                    className="px-2 py-0.5 rounded-full text-xs font-bold"
                    style={{ backgroundColor: category.color, color: '#fff' }}
                  >
                    {pendingCount}
                  </span>
                )}
              </button>
            )
          })}

          {sortedCategories.length === 0 && (
            <div className="text-center p-6 text-muted-foreground text-sm border-2 border-dashed rounded-xl">
              No hay listas todavía.<br/>Escribe <span className="font-mono bg-muted px-1 py-0.5 rounded">@lista item</span> en el chat.
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
