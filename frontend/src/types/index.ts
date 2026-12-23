export interface Mensagem {
  id: number;
  from: 'cliente' | 'bot';
  text: string;
  options: string[];
  rule: string | null;
  matched: string[];
}

export interface Conversa {
  id: string;
  messages: Mensagem[];
}

export interface Resposta {
  id: number;
  title: string;
  keywords: string[];
  text: string;
}

export type DadosResposta = Omit<Resposta, 'id'>;
