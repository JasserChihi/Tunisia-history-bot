"use client"

import { useState, useEffect, useRef } from "react"
import type { Message, Conversation } from "@/lib/types"
import { sendMessage, getConversations, saveConversation, deleteConversation, generateId } from "@/lib/chat-service"
import { ChatHeader } from "./chat-header"
import { ChatMessage } from "./chat-message"
import { ChatInput } from "./chat-input"
import { ConversationSidebar } from "./conversation-sidebar"
import { WelcomeScreen } from "./welcome-screen"
// LIGNE SUPPRIMÉE : import { ScrollArea } from "@/components/ui/scroll-area"
import { useMediaQuery } from "@/hooks/use-media-query"
import { Bot, Sparkles } from "lucide-react"

export function Chatbot() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  
  // Cette ref permet de contrôler le scroll (aller en bas automatiquement)
  const scrollRef = useRef<HTMLDivElement>(null)
  const isMobile = useMediaQuery("(max-width: 768px)")

  useEffect(() => {
    const stored = getConversations()
    setConversations(stored)
  }, [])

  // Scroll automatique vers le bas à chaque nouveau message
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [currentConversation?.messages.length, isLoading])

  const createNewConversation = (): Conversation => {
    return {
      id: generateId(),
      title: "Nouvelle conversation",
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  }

  const handleNewConversation = () => {
    const newConv = createNewConversation()
    setCurrentConversation(newConv)
    setMobileSidebarOpen(false)
  }

  const handleSelectConversation = (id: string) => {
    const conv = conversations.find((c) => c.id === id)
    if (conv) {
      setCurrentConversation(conv)
      setMobileSidebarOpen(false)
    }
  }

  const handleDeleteConversation = (id: string) => {
    deleteConversation(id)
    setConversations((prev) => prev.filter((c) => c.id !== id))
    if (currentConversation?.id === id) {
      setCurrentConversation(null)
    }
  }

  const handleSendMessage = async (content: string) => {
    let conv = currentConversation || createNewConversation()

    const userMessage: Message = {
      id: generateId(),
      role: "user",
      content,
      timestamp: new Date(),
    }

    if (conv.messages.length === 0) {
      conv.title = content.slice(0, 50) + (content.length > 50 ? "..." : "")
    }

    conv = {
      ...conv,
      messages: [...conv.messages, userMessage],
      updatedAt: new Date(),
    }

    setCurrentConversation(conv)
    setIsLoading(true)

    try {
      const response = await sendMessage(content)

      const assistantMessage: Message = {
        id: generateId(),
        role: "assistant",
        content: response.answer,
        timestamp: new Date(),
        latency: response.latency,
        sources: response.sources,
      }

      conv = {
        ...conv,
        messages: [...conv.messages, assistantMessage],
        updatedAt: new Date(),
      }

      setCurrentConversation(conv)
      saveConversation(conv)
      setConversations((prev) => {
        const existing = prev.findIndex((c) => c.id === conv.id)
        if (existing >= 0) {
          const updated = [...prev]
          updated[existing] = conv
          return updated
        }
        return [conv, ...prev]
      })
    } catch (error) {
      console.error("Error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="h-screen flex bg-background relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/3 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gold/3 rounded-full blur-3xl" />
      </div>

      <div className="hidden md:block relative z-10">
        <ConversationSidebar
          conversations={conversations}
          currentId={currentConversation?.id || null}
          onSelect={handleSelectConversation}
          onNew={handleNewConversation}
          onDelete={handleDeleteConversation}
          isCollapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </div>

      {isMobile && mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative z-50">
            <ConversationSidebar
              conversations={conversations}
              currentId={currentConversation?.id || null}
              onSelect={handleSelectConversation}
              onNew={handleNewConversation}
              onDelete={handleDeleteConversation}
              isCollapsed={false}
              onToggle={() => setMobileSidebarOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <ChatHeader onMenuClick={() => setMobileSidebarOpen(true)} showMenuButton={isMobile} />

        {!currentConversation || currentConversation.messages.length === 0 ? (
          <WelcomeScreen onQuestionClick={handleSendMessage} />
        ) : (
          /* --- DÉBUT MODIFICATION --- */
          /* Remplacement de ScrollArea par une div standard avec overflow-y-auto */
          <div className="flex-1 overflow-y-auto custom-scrollbar" ref={scrollRef}>
            <div className="p-4 md:p-6 space-y-4 max-w-4xl mx-auto">
              {currentConversation.messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
              {isLoading && (
                <div className="flex gap-4 p-5 rounded-2xl bg-card border border-border shadow-sm animate-slide-up">
                  <div className="relative shrink-0">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary to-gold rounded-xl blur-lg opacity-30 animate-pulse" />
                    <div className="relative w-11 h-11 rounded-xl bg-gradient-to-br from-primary to-gold flex items-center justify-center">
                      <Bot className="w-5 h-5 text-primary-foreground animate-pulse" />
                    </div>
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold bg-gradient-to-r from-primary to-gold bg-clip-text text-transparent">
                        Assistant Histoire
                      </span>
                      <Sparkles className="w-4 h-4 text-gold animate-pulse" />
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>Recherche en cours</span>
                      <div className="flex gap-1">
                        {[0, 1, 2].map((i) => (
                          <div
                            key={i}
                            className="w-1.5 h-1.5 rounded-full bg-primary animate-typing"
                            style={{ animationDelay: `${i * 0.2}s` }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          /* --- FIN MODIFICATION --- */
        )}

        <div className="p-4 md:p-6 glass border-t border-border/50">
          <div className="max-w-4xl mx-auto">
            <ChatInput onSend={handleSendMessage} isLoading={isLoading} />
          </div>
        </div>
      </div>
    </div>
  )
}