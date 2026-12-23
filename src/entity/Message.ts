import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Conversation } from './Conversation';

@Entity('tab_mensagem')
export class Message {
  @PrimaryGeneratedColumn({ name: 'id_mensagem' })
  id: number;

  @Column({ name: 'tx_origem', type: 'varchar', length: 10 })
  from: 'cliente' | 'bot';

  @Column({ name: 'tx_texto', type: 'varchar', length: 800 })
  text: string;

  /** Botões de resposta rápida mostrados junto da mensagem. */
  @Column({ name: 'tx_opcoes', type: 'simple-json' })
  options: string[];

  /** Regra que gerou a resposta do bot. */
  @Column({ name: 'tx_regra', type: 'varchar', length: 60, nullable: true })
  rule: string | null;

  /** Palavras do cliente que ativaram a regra. */
  @Column({ name: 'tx_palavras', type: 'simple-json' })
  matched: string[];

  @CreateDateColumn({ name: 'dt_criacao' })
  createdAt: Date;

  // muitas mensagens para uma conversa
  @ManyToOne(() => Conversation, (conversation) => conversation.messages, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_conversa' })
  conversation: Conversation;

  @Column({ name: 'id_conversa' })
  conversationId: string;
}
