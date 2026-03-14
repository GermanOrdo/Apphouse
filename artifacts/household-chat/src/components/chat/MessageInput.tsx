import { useState, useRef, useEffect } from "react";
import { Send, Hash, ListTodo } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

interface MessageInputProps {
  onSendMessage: (text: string) => void;
  onCommandList: () => void;
  onCommandPending: () => void;
}

export function MessageInput({ onSendMessage, onCommandList, onCommandPending }: MessageInputProps) {
  const [text, setText] = useState("");
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [mentionFilter, setMentionFilter] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  
  const categories = useStore(state => state.categories);

  useEffect(() => {
    const lastWord = text.split(/\s+/).pop();
    if (lastWord && lastWord.startsWith('@')) {
      setShowAutocomplete(true);
      setMentionFilter(lastWord.substring(1).toLowerCase());
    } else {
      setShowAutocomplete(false);
    }
  }, [text]);

  const filteredCategories = categories.filter(c => 
    c.name.toLowerCase().includes(mentionFilter)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    if (trimmed === '/listas') {
      onCommandList();
      setText("");
      return;
    }

    if (trimmed === '/pendientes') {
      onCommandPending();
      setText("");
      return;
    }

    onSendMessage(trimmed);
    setText("");
    setShowAutocomplete(false);
  };

  const insertCategory = (catName: string) => {
    const words = text.split(/\s+/);
    words.pop(); // Remove the partial @mention
    const newText = [...words, `@${catName} `].join(' ');
    setText(newText.trimStart());
    inputRef.current?.focus();
    setShowAutocomplete(false);
  };

  return (
    <div className="relative bg-background border-t p-3 sm:p-4">
      {/* Autocomplete Popover */}
      {showAutocomplete && (
        <div className="absolute bottom-full left-4 mb-2 w-64 bg-card rounded-xl shadow-xl border border-border overflow-hidden z-50 animate-in fade-in slide-in-from-bottom-2">
          <div className="px-3 py-2 text-xs font-semibold text-muted-foreground bg-muted/50 border-b">
            Sugerencias de listas
          </div>
          <div className="max-h-48 overflow-y-auto p-1">
            {filteredCategories.length > 0 ? (
              filteredCategories.map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => insertCategory(c.name)}
                  className="w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-muted flex items-center gap-2 transition-colors"
                >
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: c.color }} />
                  {c.name}
                </button>
              ))
            ) : (
              <div className="px-3 py-4 text-sm text-center text-muted-foreground">
                Se creará una nueva lista
              </div>
            )}
          </div>
        </div>
      )}

      {/* Command hints helper - extremely subtle */}
      {!text && (
        <div className="absolute -top-8 left-0 right-0 flex justify-center gap-4 pointer-events-none opacity-50">
          <span className="text-xs bg-background/80 backdrop-blur px-2 py-1 rounded-full border shadow-sm">/listas</span>
          <span className="text-xs bg-background/80 backdrop-blur px-2 py-1 rounded-full border shadow-sm">/pendientes</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="relative max-w-4xl mx-auto flex items-end gap-2">
        <div className="relative flex-1 bg-white border-2 border-border rounded-2xl focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10 transition-all duration-300 shadow-sm overflow-hidden">
          <input
            ref={inputRef}
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Escribe un mensaje o @lista item..."
            className="w-full bg-transparent px-4 py-3.5 outline-none text-foreground placeholder:text-muted-foreground/70"
            autoComplete="off"
          />
        </div>
        
        <button
          type="submit"
          disabled={!text.trim()}
          className={cn(
            "p-3.5 rounded-2xl flex-shrink-0 transition-all duration-300 flex items-center justify-center",
            text.trim() 
              ? "bg-primary text-primary-foreground shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0" 
              : "bg-muted text-muted-foreground/50 cursor-not-allowed"
          )}
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
}
