"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Send, Loader2, Sparkles } from "lucide-react"

interface ChatInputProps {
  onSend: (message: string) => void
  isLoading: boolean
  disabled?: boolean
}

export function ChatInput({ onSend, isLoading, disabled }: ChatInputProps) {
  const [input, setInput] = useState("")
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim() && !isLoading && !disabled) {
      onSend(input.trim())
      setInput("")
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`
    }
  }, [input])

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 via-gold/20 to-primary/20 rounded-2xl blur-lg opacity-50" />

      <div className="relative flex gap-3 items-end p-2 bg-card rounded-2xl border border-border shadow-lg">
        <div className="flex-1 relative">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Posez votre question sur l'histoire de la Tunisie..."
            className="min-h-[52px] max-h-[150px] resize-none border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-sm"
            disabled={isLoading || disabled}
            rows={1}
          />
        </div>

        <Button
          type="submit"
          size="icon"
          className={cn(
            "h-12 w-12 shrink-0 rounded-xl transition-all duration-300",
            input.trim()
              ? "bg-gradient-to-br from-primary to-gold hover:opacity-90 shadow-lg shadow-primary/25"
              : "bg-muted text-muted-foreground",
          )}
          disabled={!input.trim() || isLoading || disabled}
        >
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
        </Button>
      </div>

      <div className="flex items-center justify-center gap-2 mt-2 text-xs text-muted-foreground">
        <Sparkles className="w-3 h-3" />
        <span>Appuyez sur Entrée pour envoyer</span>
      </div>
    </form>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ")
}
