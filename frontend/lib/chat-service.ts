import type { ChatResponse, Message, Conversation } from "./types"

const API_URL = "http://127.0.0.1:5000/chat"

export async function sendMessage(message: string): Promise<ChatResponse> {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data: ChatResponse = await response.json()
    return data
  } catch (error) {
    console.error("Error sending message:", error)
    // Return a fallback response for demo/development
    return {
      answer:
        "Désolé, je ne peux pas me connecter au serveur pour le moment. Veuillez vérifier que le backend Flask est en cours d'exécution sur http://127.0.0.1:5000",
      latency: 0,
      sources: [],
    }
  }
}

// Local storage helpers for conversation history (MongoDB simulation)
const STORAGE_KEY = "tunisia_chat_history"

export function getConversations(): Conversation[] {
  if (typeof window === "undefined") return []
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) return []
  try {
    const conversations = JSON.parse(stored)
    return conversations.map((conv: Conversation) => ({
      ...conv,
      createdAt: new Date(conv.createdAt),
      updatedAt: new Date(conv.updatedAt),
      messages: conv.messages.map((msg: Message) => ({
        ...msg,
        timestamp: new Date(msg.timestamp),
      })),
    }))
  } catch {
    return []
  }
}

export function saveConversation(conversation: Conversation): void {
  if (typeof window === "undefined") return
  const conversations = getConversations()
  const existingIndex = conversations.findIndex((c) => c.id === conversation.id)

  if (existingIndex >= 0) {
    conversations[existingIndex] = conversation
  } else {
    conversations.unshift(conversation)
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations))
}

export function deleteConversation(id: string): void {
  if (typeof window === "undefined") return
  const conversations = getConversations().filter((c) => c.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations))
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}
