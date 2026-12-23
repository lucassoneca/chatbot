import { apiRequest } from './api';
import type { Conversa, DadosResposta, Mensagem, Resposta } from '../types';

const enviar = (method: string, corpo?: unknown): RequestInit => ({ method, body: corpo ? JSON.stringify(corpo) : undefined });

// Conversa
export const comecarConversa = () => apiRequest<Conversa>('/conversas', enviar('POST'));
export const buscarConversa = (id: string) => apiRequest<Conversa>(`/conversas/${id}`);
export const enviarMensagem = (id: string, text: string) =>
  apiRequest<Mensagem[]>(`/conversas/${id}/mensagens`, enviar('POST', { text }));

// Painel
export const entrar = (senha: string) => apiRequest<{ token: string }>('/auth/login', enviar('POST', { senha }));
export const listarRespostas = () => apiRequest<Resposta[]>('/respostas');
export const criarResposta = (dados: DadosResposta) => apiRequest<Resposta>('/respostas', enviar('POST', dados));
export const editarResposta = (id: number, dados: DadosResposta) => apiRequest<Resposta>(`/respostas/${id}`, enviar('PUT', dados));
export const apagarResposta = (id: number) => apiRequest<void>(`/respostas/${id}`, enviar('DELETE'));
