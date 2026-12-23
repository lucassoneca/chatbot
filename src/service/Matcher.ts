import { Injectable } from '@nestjs/common';
import { Reply } from '../entity/Reply';

export interface Match {
  reply: Reply;
  words: string[];
}

/** Decide qual resposta combina com o que o cliente escreveu. Não acessa banco nem rede. */
@Injectable()
export class MatcherService {
  /** "Qual o HORÁRIO?" vira "qual o horario" */
  normalize(text: string): string {
    return text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  /** Vence a resposta com mais palavras-chave na frase. No empate, a cadastrada primeiro. */
  findReply(text: string, replies: Reply[]): Match | null {
    const phrase = ` ${this.normalize(text)} `;
    let best: Match | null = null;
    for (const reply of replies) {
      const words = reply.keywords.filter((keyword) => {
        const word = this.normalize(keyword);
        return word !== '' && phrase.includes(` ${word} `);
      });
      if (words.length > (best?.words.length ?? 0)) best = { reply, words };
    }
    return best;
  }

  /** Encontra um número de lote com 4 a 6 dígitos no meio da frase. */
  findBatch(text: string): string | null {
    return text.match(/\b\d{4,6}\b/)?.[0] ?? null;
  }
}
