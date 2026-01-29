export interface Source {
  file: string
  page: number
}

export interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
  latency?: number
  sources?: Source[]
}

export interface Conversation {
  id: string
  title: string
  messages: Message[]
  createdAt: Date
  updatedAt: Date
}

export interface ChatResponse {
  answer: string
  latency: number
  sources: Source[]
}
