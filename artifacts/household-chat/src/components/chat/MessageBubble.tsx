import { format } from "date-fns";
import { es } from "date-fns/locale";
import { motion } from "framer-motion";
import { CheckCircle2, Info } from "lucide-react";
import { useStore, type Message } from "@/lib/store";
import { cn } from "@/lib/utils";

interface MessageBubbleProps {
  message: Message;
  showSender?: boolean;
  onCategoryClick?: (categoryId: string) => void;
}

export function MessageBubble({ message, showSender = true, onCategoryClick }: MessageBubbleProps) {
  const { users, categories, activeUserId } = useStore();
  
  if (message.type === 'system' || message.type === 'confirmation') {
    const isConfirmation = message.type === 'confirmation';
    const category = categories.find(c => c.id === message.categoryId);
    
    return (
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-center my-4"
      >
        <div className={cn(
          "px-4 py-2 rounded-full text-xs font-medium flex items-center gap-2 max-w-[85%] shadow-sm",
          isConfirmation ? "bg-green-50 text-green-700 border border-green-200" : "bg-muted text-muted-foreground"
        )}>
          {isConfirmation ? <CheckCircle2 className="w-4 h-4" /> : <Info className="w-4 h-4" />}
          <span>{message.text}</span>
          
          {category && isConfirmation && (
            <button 
              onClick={() => onCategoryClick?.(category.id)}
              className="ml-1 hover:underline font-bold"
              style={{ color: category.color }}
            >
              {category.name}
            </button>
          )}
        </div>
      </motion.div>
    );
  }

  const isMe = message.userId === activeUserId;
  const sender = users.find(u => u.id === message.userId);

  // Parse text to find @category mentions to style them
  const renderTextWithMentions = (text: string) => {
    const parts = text.split(/(@\w+)/g);
    
    return parts.map((part, i) => {
      if (part.startsWith('@')) {
        const catName = part.substring(1).toLowerCase();
        const category = categories.find(c => c.name === catName);
        if (category) {
          return (
            <button
              key={i}
              onClick={() => onCategoryClick?.(category.id)}
              className="px-1.5 py-0.5 rounded-md text-xs font-bold mx-0.5 hover-elevate transition-transform active:scale-95 inline-flex items-center"
              style={{ 
                backgroundColor: `${category.color}20`, 
                color: category.color 
              }}
            >
              {part}
            </button>
          );
        }
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95, originX: isMe ? 1 : 0 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn("flex flex-col mb-4", isMe ? "items-end" : "items-start")}
    >
      {showSender && !isMe && sender && (
        <span className="text-xs text-muted-foreground ml-2 mb-1">{sender.name}</span>
      )}
      
      <div 
        className={cn(
          "max-w-[85%] sm:max-w-[75%] px-5 py-3 rounded-2xl shadow-sm text-[15px] leading-relaxed",
          isMe 
            ? "bg-primary text-primary-foreground rounded-tr-sm" 
            : "bg-white border border-border text-foreground rounded-tl-sm"
        )}
      >
        {renderTextWithMentions(message.text)}
      </div>
      
      <span className="text-[10px] text-muted-foreground/60 mt-1 mx-2">
        {format(message.timestamp, 'HH:mm')}
      </span>
    </motion.div>
  );
}
