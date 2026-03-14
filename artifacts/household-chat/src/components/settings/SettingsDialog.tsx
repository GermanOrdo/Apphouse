import { useState } from "react";
import { Settings, X, Plus, Trash2, GripVertical, AlertTriangle } from "lucide-react";
import { useStore, CATEGORY_COLORS, type Category } from "@/lib/store";
import { cn } from "@/lib/utils";

interface SettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsDialog({ isOpen, onClose }: SettingsDialogProps) {
  const store = useStore();
  const [activeTab, setActiveTab] = useState<'users' | 'categories' | 'data'>('users');
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState(CATEGORY_COLORS[0].value);

  if (!isOpen) return null;

  const handleAddCategory = () => {
    if (newCatName.trim()) {
      store.addCategory(newCatName.trim(), newCatColor);
      setNewCatName('');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-card w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-300">
        
        <div className="px-6 py-4 border-b flex items-center justify-between bg-muted/30">
          <h2 className="text-xl font-display font-bold flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary" />
            Configuración
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-background rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col sm:flex-row flex-1 overflow-hidden">
          {/* Tabs */}
          <div className="w-full sm:w-48 border-b sm:border-b-0 sm:border-r bg-muted/10 p-2 sm:p-4 flex flex-row sm:flex-col gap-1 overflow-x-auto sm:overflow-visible">
            {[
              { id: 'users', label: 'Usuarios' },
              { id: 'categories', label: 'Categorías' },
              { id: 'data', label: 'Datos' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "px-4 py-2.5 rounded-xl text-sm font-medium text-left transition-all whitespace-nowrap",
                  activeTab === tab.id 
                    ? "bg-primary text-primary-foreground shadow-md" 
                    : "hover:bg-muted text-muted-foreground hover:text-foreground"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 p-6 overflow-y-auto bg-background">
            
            {activeTab === 'users' && (
              <div className="space-y-6">
                <h3 className="font-semibold text-lg border-b pb-2">Perfiles de Usuario</h3>
                {store.users.map(user => (
                  <div key={user.id} className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">
                      Nombre ({user.id === 'u1' ? 'Principal' : 'Secundario'})
                    </label>
                    <input
                      type="text"
                      value={user.name}
                      onChange={(e) => store.updateUser(user.id, e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                    />
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'categories' && (
              <div className="space-y-6">
                <h3 className="font-semibold text-lg border-b pb-2">Gestionar Listas</h3>
                
                <div className="space-y-3">
                  {store.categories.sort((a,b) => a.order - b.order).map(cat => (
                    <div key={cat.id} className="flex items-center gap-3 p-3 border rounded-xl bg-card shadow-sm">
                      <div className="p-2 cursor-grab text-muted-foreground hover:text-foreground">
                        <GripVertical className="w-4 h-4" />
                      </div>
                      
                      <div className="flex-1">
                        <input
                          type="text"
                          value={cat.name}
                          onChange={(e) => store.updateCategory(cat.id, { name: e.target.value })}
                          className="w-full bg-transparent font-medium outline-none px-2 py-1 rounded hover:bg-muted focus:bg-muted focus:ring-2 focus:ring-primary/20"
                        />
                      </div>

                      <div className="flex gap-1">
                        {CATEGORY_COLORS.slice(0, 5).map(c => (
                          <button
                            key={c.value}
                            onClick={() => store.updateCategory(cat.id, { color: c.value })}
                            className={cn(
                              "w-6 h-6 rounded-full transition-transform",
                              cat.color === c.value ? "scale-110 ring-2 ring-offset-2 ring-foreground" : "hover:scale-110"
                            )}
                            style={{ backgroundColor: c.value }}
                          />
                        ))}
                      </div>

                      <button
                        onClick={() => {
                          if (confirm(`¿Eliminar la categoría "${cat.name}"? Se borrarán todos sus items.`)) {
                            store.deleteCategory(cat.id);
                          }
                        }}
                        className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg ml-2"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="p-4 bg-muted/30 border rounded-xl space-y-4">
                  <h4 className="text-sm font-semibold">Nueva Lista</h4>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="Nombre de la lista..."
                      className="flex-1 px-4 py-2 border-2 border-border rounded-xl focus:border-primary outline-none"
                    />
                    <button
                      onClick={handleAddCategory}
                      disabled={!newCatName.trim()}
                      className="px-4 py-2 bg-primary text-primary-foreground rounded-xl font-medium disabled:opacity-50 hover:shadow-md"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {CATEGORY_COLORS.map(c => (
                      <button
                        key={c.value}
                        onClick={() => setNewCatColor(c.value)}
                        className={cn(
                          "w-8 h-8 rounded-full transition-transform",
                          newCatColor === c.value ? "scale-110 ring-2 ring-offset-2 ring-primary" : "hover:scale-110 opacity-70"
                        )}
                        style={{ backgroundColor: c.value }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'data' && (
              <div className="space-y-6">
                <h3 className="font-semibold text-lg border-b pb-2">Mantenimiento de Datos</h3>
                
                <div className="p-4 border border-destructive/20 bg-destructive/5 rounded-xl space-y-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-destructive mt-0.5" />
                    <div>
                      <h4 className="font-medium text-destructive">Limpiar Chat</h4>
                      <p className="text-sm text-destructive/80 mt-1">
                        Borra todos los mensajes de la conversación, pero mantiene las listas y los items intactos.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if(confirm('¿Seguro que quieres borrar todo el historial de chat?')) store.clearMessages();
                    }}
                    className="w-full px-4 py-2.5 bg-background border border-destructive text-destructive rounded-xl font-medium hover:bg-destructive hover:text-white transition-colors"
                  >
                    Borrar Historial de Chat
                  </button>
                </div>

                <div className="p-4 border border-destructive bg-destructive/10 rounded-xl space-y-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-destructive mt-0.5" />
                    <div>
                      <h4 className="font-medium text-destructive">Restablecimiento de Fábrica</h4>
                      <p className="text-sm text-destructive/80 mt-1">
                        Borra TODO: mensajes, listas, configuraciones. La app volverá a su estado inicial.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if(confirm('¡ATENCIÓN! Esto borrará absolutamente todos los datos. ¿Continuar?')) {
                        store.resetStore();
                        onClose();
                      }
                    }}
                    className="w-full px-4 py-2.5 bg-destructive text-destructive-foreground rounded-xl font-medium hover:bg-destructive/90 transition-colors shadow-lg shadow-destructive/20"
                  >
                    Borrar TODO
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
