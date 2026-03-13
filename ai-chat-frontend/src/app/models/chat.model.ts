export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  isError?: boolean;
  imageUrl?: string;
}

export interface ChatConversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  lastUpdated: Date;
}

export interface ChatRequest {
  message: string;
}

export interface ChatResponse {
  reply: string;
}
