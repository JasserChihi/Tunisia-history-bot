"use client"

import type { Conversation } from "@/lib/types"
import { Button } from "@/components/ui/button"
// Ligne supprimée : import { ScrollArea } ... (On n'en a plus besoin)
import { cn } from "@/lib/utils"
import { MessageSquarePlus, Trash2, History, ChevronLeft, ChevronRight, Sparkles } from "lucide-react"

interface ConversationSidebarProps {
  conversations: Conversation[]
  currentId: string | null
  onSelect: (id: string) => void
  onNew: () => void
  onDelete: (id: string) => void
  isCollapsed: boolean
  onToggle: () => void
}

export function ConversationSidebar({
  conversations,
  currentId,
  onSelect,
  onNew,
  onDelete,
  isCollapsed,
  onToggle,
}: ConversationSidebarProps) {
  return (
    <div
      className={cn(
        "h-full bg-sidebar flex flex-col transition-all duration-300 relative overflow-hidden border-r border-sidebar-border",
        isCollapsed ? "w-[60px]" : "w-64",
      )}
    >
      <div className="absolute inset-0 mosaic-pattern opacity-[0.02] pointer-events-none" />

      {/* --- EN-TÊTE --- */}
      <div className="relative z-10 p-3 border-b border-sidebar-border flex items-center justify-between">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-gold flex items-center justify-center">
              <History className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <span className="font-semibold text-sm text-sidebar-foreground">Historique</span>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          className="shrink-0 h-8 w-8 text-sidebar-foreground hover:bg-sidebar-accent"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </Button>
      </div>

      {/* --- BOUTON NOUVEAU --- */}
      <div className="relative z-10 p-3">
        <Button
          onClick={onNew}
          className={cn(
            "gap-2 bg-gradient-to-r from-primary to-gold hover:opacity-90 text-primary-foreground shadow-md transition-all text-sm h-9",
            isCollapsed ? "w-9 h-9 p-0" : "w-full",
          )}
        >
          <MessageSquarePlus className="w-4 h-4" />
          {!isCollapsed && "Nouvelle conversation"}
        </Button>
      </div>

      {/* --- ZONE DE DÉFILEMENT (MODIFIÉE) --- */}
      {/* On remplace ScrollArea par une div avec overflow-y-auto */}
      <div className="flex-1 relative z-10 overflow-y-auto">
        <div className="p-2 space-y-1">
          {conversations.length === 0 ? (
            <div className={cn("text-center py-6", isCollapsed && "hidden")}>
              <Sparkles className="w-6 h-6 text-sidebar-foreground/30 mx-auto mb-2" />
              <p className="text-xs text-sidebar-foreground/50">Aucune conversation</p>
            </div>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.id}
                className={cn(
                  "group flex items-center gap-2 rounded-lg transition-all",
                  currentId === conv.id
                    ? "bg-sidebar-accent border border-primary/20"
                    : "hover:bg-sidebar-accent/50 border border-transparent",
                )}
              >
                <button
                  onClick={() => onSelect(conv.id)}
                  className={cn(
                    "flex-1 text-left p-2 text-xs truncate text-sidebar-foreground",
                    isCollapsed && "p-2 flex justify-center",
                  )}
                  title={conv.title}
                >
                  {isCollapsed ? (
                    <MessageSquarePlus className="w-4 h-4" />
                  ) : (
                    <span className={cn(currentId === conv.id && "font-medium")}>{conv.title}</span>
                  )}
                </button>
                {!isCollapsed && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="opacity-0 group-hover:opacity-100 h-7 w-7 mr-1 text-sidebar-foreground/50 hover:text-destructive hover:bg-destructive/10"
                    onClick={(e) => {
                      e.stopPropagation()
                      onDelete(conv.id)
                    }}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* --- PIED DE PAGE --- */}
      {!isCollapsed && (
        <div className="relative z-10 p-3 border-t border-sidebar-border">
          <div className="flex items-center justify-between text-xs text-sidebar-foreground/50">
            <span>{conversations.length} conv.</span>
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              IA
            </span>
          </div>
        </div>
      )}
    </div>
  )
}