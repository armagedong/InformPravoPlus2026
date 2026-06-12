import { api } from './client';
import type { AuthUser } from './types';

export interface ChatMessage {
  id: string;
  text: string;
  createdAt: string;
  author: Pick<AuthUser, 'id' | 'fullName' | 'role'>;
}

export async function fetchChatMessages(params?: {
  limit?: number;
  after?: string;
}): Promise<ChatMessage[]> {
  const { data } = await api.get<ChatMessage[]>('/chat/messages', { params });
  return data;
}

export async function sendChatMessage(text: string): Promise<ChatMessage> {
  const { data } = await api.post<ChatMessage>('/chat/messages', { text });
  return data;
}
