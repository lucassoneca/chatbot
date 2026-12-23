import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Message } from './Message';

/** Em que ponto da conversa o cliente está. */
export enum Step {
  MENU = 'MENU',
  WAITING_BATCH = 'AGUARDANDO_LOTE',
}

@Entity('tab_conversa')
export class Conversation {
  // uuid: ninguém adivinha o endereço da conversa de outra pessoa
  @PrimaryGeneratedColumn('uuid', { name: 'id_conversa' })
  id: string;

  @Column({ name: 'tx_etapa', type: 'varchar', length: 20, default: Step.MENU })
  step: Step;

  @CreateDateColumn({ name: 'dt_criacao' })
  createdAt: Date;

  // uma conversa para muitas mensagens
  @OneToMany(() => Message, (message) => message.conversation)
  messages: Message[];
}
