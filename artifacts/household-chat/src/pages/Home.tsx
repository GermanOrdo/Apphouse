import { useState, useRef, useEffect } from "react";
import { Menu, Settings as SettingsIcon, UserCircle2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { Sidebar } from "@/components/chat/Sidebar";
import { MessageInput } from "@/components/chat/MessageInput";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { CategoryList } from "@/components/chat/CategoryList";
import { SettingsDialog } from "@/components/settings/SettingsDialog";
import { motion } from "framer-motion";

export default function Home() {
  const store = useStore();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const chatScrollRef = useRef<HTMLDivElement>(null);

  const activeUser = store.users.find(u => u.id === store.activeUserId);
  const selectedCategory = selectedCategoryId ? store.categories.find(c => c.id === selectedCategoryId) : null;

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (chatScrollRef.current && !selectedCategory) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [store.messages, selectedCategory]);

  const toggleActiveUser = () => {
    const nextUserId = store.activeUserId === 'u1' ? 'u2' : 'u1';
    store.setActiveUser(nextUserId);
  };

  const handleSendMessage = (text: string) => {
    // Check if it's a category assignment: @category item text
    const categoryMatch = text.match(/^@(\w+)\s+(.+)$/);

    if (categoryMatch) {
      const categoryName = categoryMatch[1].toLowerCase();
      const itemText = categoryMatch[2];
      
      // 1. Ensure category exists
      const category = store.addCategory(categoryName);
      
      // 2. Add item
      store.addItem(itemText, category.id, store.activeUserId);
      
      // 3. Add invisible system confirmation (we don't add the original chat message)
      store.addMessage({
        text: `✔ Guardado en ${category.name}`,
        userId: 'system',
        type: 'confirmation',
        categoryId: category.id
      });
    } else {
      // Normal message
      store.addMessage({
        text,
        userId: store.activeUserId,
        type: 'chat'
      });
    }
  };

  const handleCommandList = () => {
    const catList = store.categories.map(c => `• @${c.name}`).join('\n');
    store.addMessage({
      text: `Listas disponibles:\n${catList || 'No hay listas aún.'}`,
      userId: 'system',
      type: 'system'
    });
  };

  const handleCommandPending = () => {
    const pendingItems = store.items.filter(i => !i.completed);
    if (pendingItems.length === 0) {
      store.addMessage({ text: "No hay tareas pendientes. ¡Buen trabajo!", userId: 'system', type: 'system' });
      return;
    }
    
    // Group by category
    const grouped = store.categories.map(c => {
      const items = pendingItems.filter(i => i.categoryId === c.id);
      if (items.length === 0) return null;
      return `${c.name}:\n` + items.map(i => `  - ${i.text}`).join('\n');
    }).filter(Boolean).join('\n\n');

    store.addMessage({
      text: `Pendientes:\n\n${grouped}`,
      userId: 'system',
      type: 'system'
    });
  };

  return (
    <div className="flex h-[100dvh] w-full bg-background overflow-hidden text-foreground selection:bg-primary/20">
      
      <Sidebar 
        isMobileOpen={isSidebarOpen}
        onCloseMobile={() => setIsSidebarOpen(false)}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={setSelectedCategoryId}
      />

      <main className="flex-1 flex flex-col min-w-0 relative">
        {/* Top Header */}
        <header className="h-16 px-4 border-b border-border/50 bg-background/80 backdrop-blur-md flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 -ml-2 rounded-full hover:bg-muted transition-colors md:hidden"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="font-display font-bold text-lg hidden sm:block">Hogar Chat</h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleActiveUser}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted/50 hover:bg-muted transition-colors border shadow-sm group"
            >
              <UserCircle2 className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
              <span className="text-sm font-medium">{activeUser?.name}</span>
            </button>
            
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 rounded-full hover:bg-muted transition-colors"
            >
              <SettingsIcon className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </header>

        {/* Dynamic Content Area */}
        <div className="flex-1 relative overflow-hidden">
          {selectedCategory ? (
            <CategoryList 
              category={selectedCategory} 
              onBack={() => setSelectedCategoryId(null)} 
            />
          ) : (
            <div className="absolute inset-0 flex flex-col">
              {/* Chat Messages */}
              <div 
                ref={chatScrollRef}
                className="flex-1 overflow-y-auto p-4 sm:p-6 scroll-smooth"
              >
                <div className="max-w-3xl mx-auto flex flex-col gap-1 pb-4">
                  {store.messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground opacity-50 mt-32">
                      <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                        💬
                      </div>
                      <p>No hay mensajes todavía.<br/>¡Escribe algo para empezar!</p>
                    </div>
                  ) : (
                    store.messages.map((msg, index) => {
                      const prevMsg = store.messages[index - 1];
                      const showSender = !prevMsg || prevMsg.userId !== msg.userId || (msg.timestamp - prevMsg.timestamp > 5 * 60 * 1000);
                      
                      return (
                        <MessageBubble 
                          key={msg.id} 
                          message={msg} 
                          showSender={showSender}
                          onCategoryClick={setSelectedCategoryId}
                        />
                      );
                    })
                  )}
                </div>
              </div>

              {/* Chat Input */}
              <MessageInput 
                onSendMessage={handleSendMessage}
                onCommandList={handleCommandList}
                onCommandPending={handleCommandPending}
              />
            </div>
          )}
        </div>
      </main>

      <SettingsDialog 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
      />
    </div>
  );
}
