import { useState } from "react";
import { ArrowLeft, Check, Plus, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useStore, type Category } from "@/lib/store";
import { cn } from "@/lib/utils";

interface CategoryListProps {
  category: Category;
  onBack: () => void;
}

export function CategoryList({ category, onBack }: CategoryListProps) {
  const [newItemText, setNewItemText] = useState("");
  const { items, toggleItem, deleteItem, addItem, activeUserId } = useStore();

  const categoryItems = items
    .filter(i => i.categoryId === category.id)
    .sort((a, b) => Number(a.completed) - Number(b.completed) || b.timestamp - a.timestamp);

  const pendingCount = categoryItems.filter(i => !i.completed).length;
  const totalCount = categoryItems.length;

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemText.trim()) return;
    addItem(newItemText.trim(), category.id, activeUserId);
    setNewItemText("");
  };

  return (
    <div className="flex flex-col h-full bg-background absolute inset-0 z-20 md:static">
      <header className="px-4 py-4 md:py-6 border-b flex items-center gap-4 bg-card/50 backdrop-blur-md sticky top-0 z-10">
        <button 
          onClick={onBack}
          className="p-2 rounded-full hover:bg-muted transition-colors md:hidden"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        
        <div 
          className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm"
          style={{ backgroundColor: `${category.color}20`, color: category.color }}
        >
          <Check className="w-5 h-5" />
        </div>
        
        <div className="flex-1">
          <h2 className="text-xl font-display font-bold leading-tight">{category.name}</h2>
          <p className="text-sm text-muted-foreground">
            {pendingCount} de {totalCount} pendientes
          </p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-muted/20">
        <div className="max-w-2xl mx-auto space-y-3">
          <AnimatePresence mode="popLayout">
            {categoryItems.map(item => (
              <motion.div
                layout
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                key={item.id}
                className={cn(
                  "group flex items-center gap-3 p-3 sm:p-4 rounded-2xl border transition-all duration-300",
                  item.completed 
                    ? "bg-background border-border/50 opacity-60" 
                    : "bg-card shadow-sm border-border hover:shadow-md hover:border-primary/20"
                )}
              >
                <button
                  onClick={() => toggleItem(item.id)}
                  className={cn(
                    "flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors",
                    item.completed 
                      ? "bg-green-500 border-green-500 text-white" 
                      : "border-muted-foreground/30 hover:border-primary hover:bg-primary/5"
                  )}
                  style={!item.completed ? { borderColor: category.color } : {}}
                >
                  {item.completed && <Check className="w-3.5 h-3.5" />}
                </button>
                
                <span className={cn(
                  "flex-1 text-[15px] transition-all",
                  item.completed && "line-through text-muted-foreground"
                )}>
                  {item.text}
                </span>

                <button
                  onClick={() => deleteItem(item.id)}
                  className="opacity-0 group-hover:opacity-100 p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {categoryItems.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 opacity-20" />
              </div>
              <p>No hay items en esta lista.</p>
            </div>
          )}
        </div>
      </div>

      <div className="p-4 border-t bg-card">
        <form onSubmit={handleAddItem} className="max-w-2xl mx-auto flex gap-2">
          <input
            type="text"
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            placeholder={`Añadir a ${category.name}...`}
            className="flex-1 bg-background border-2 border-border rounded-xl px-4 py-3 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
          />
          <button
            type="submit"
            disabled={!newItemText.trim()}
            className="px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-xl disabled:opacity-50 transition-all hover:shadow-lg active:scale-95 disabled:active:scale-100"
            style={{ backgroundColor: category.color }}
          >
            Añadir
          </button>
        </form>
      </div>
    </div>
  );
}
