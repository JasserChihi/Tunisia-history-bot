"use client"

import { Landmark, Menu, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ChatHeaderProps {
  onMenuClick?: () => void
  showMenuButton?: boolean
}

export function ChatHeader({ onMenuClick, showMenuButton }: ChatHeaderProps) {
  return (
    <header className="glass border-b border-border/50 px-4 py-3 flex items-center gap-4 relative overflow-hidden">
      <div className="absolute inset-0 mosaic-pattern pointer-events-none" />

      {showMenuButton && (
        <Button variant="ghost" size="icon" onClick={onMenuClick} className="md:hidden relative z-10">
          <Menu className="w-5 h-5" />
        </Button>
      )}

      <div className="flex items-center gap-3 relative z-10">
        <div className="relative">
          <div className="absolute inset-0 bg-primary/30 rounded-xl blur-xl animate-pulse-glow" />
          <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-primary via-primary to-gold flex items-center justify-center shadow-lg">
            <Landmark className="w-6 h-6 text-primary-foreground" />
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-bold text-xl bg-gradient-to-r from-foreground via-primary to-gold bg-clip-text text-transparent">
              تاريخ تونس
            </h1>
            <Sparkles className="w-4 h-4 text-gold animate-pulse" />
          </div>
          <p className="text-xs text-muted-foreground">Assistant IA - Histoire de la Tunisie</p>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-3 relative z-10">
        <div className="hidden sm:flex items-center gap-2 text-xs bg-gradient-to-r from-primary/10 to-gold/10 text-foreground px-4 py-2 rounded-full border border-primary/20">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-gold"></span>
          </span>
          <span className="font-medium">3000 ans d'histoire</span>
        </div>
      </div>
    </header>
  )
}
