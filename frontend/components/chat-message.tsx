"use client"

import type { Message } from "@/lib/types"
import { cn } from "@/lib/utils"
import { User, Bot, FileText, Clock, Sparkles } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface ChatMessageProps {
  message: Message
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user"

  return (
    <div
      className={cn(
        "flex gap-4 p-5 rounded-2xl animate-slide-up relative overflow-hidden",
        isUser
          ? "bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20"
          : "bg-card border border-border shadow-sm",
      )}
    >
      <div className="relative shrink-0">
        {!isUser && (
          <div className="absolute inset-0 bg-gradient-to-br from-primary to-gold rounded-xl blur-lg opacity-30" />
        )}
        <div
          className={cn(
            "relative w-11 h-11 rounded-xl flex items-center justify-center shadow-md",
            isUser
              ? "bg-gradient-to-br from-muted to-muted/80 text-foreground"
              : "bg-gradient-to-br from-primary to-gold text-primary-foreground",
          )}
        >
          {isUser ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
        </div>
        {!isUser && (
          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-gold rounded-full flex items-center justify-center">
            <Sparkles className="w-2.5 h-2.5 text-white" />
          </div>
        )}
      </div>

      <div className="flex-1 space-y-3 min-w-0">
        <div className="flex items-center gap-3 flex-wrap">
          <span
            className={cn(
              "font-semibold",
              isUser ? "text-foreground" : "bg-gradient-to-r from-primary to-gold bg-clip-text text-transparent",
            )}
          >
            {isUser ? "Vous" : "Assistant Histoire"}
          </span>
          <span className="text-xs text-muted-foreground">
            {message.timestamp.toLocaleTimeString("fr-FR", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
          {message.latency !== undefined && message.latency > 0 && (
            <Badge variant="outline" className="text-xs gap-1.5 bg-muted/50 border-border">
              <Clock className="w-3 h-3 text-primary" />
              <span>{message.latency.toFixed(2)}s</span>
            </Badge>
          )}
        </div>

        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>

        {message.sources && message.sources.length > 0 && (
          <div className="pt-3 border-t border-border/50 space-y-2">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Sources consultées
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {message.sources.map((source, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="text-xs gap-1.5 bg-gradient-to-r from-primary/10 to-gold/10 border border-primary/20 hover:border-primary/40 transition-colors cursor-default"
                >
                  <FileText className="w-3 h-3 text-primary" />
                  <span className="font-medium">{source.file}</span>
                  <span className="text-muted-foreground">p. {source.page}</span>
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
