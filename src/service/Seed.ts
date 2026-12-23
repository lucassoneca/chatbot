import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from '../entity/Payment';
import { Reply } from '../entity/Reply';

const REPLIES = [
  {
    title: 'Horário de atendimento',
    keywords: [
      'horário',
      'horário de atendimento',
      'abre',
      'fecha',
      'aberto',
      'funcionamento',
      'sábado',
      'domingo',
    ],
    text: 'Atendemos de segunda a sexta, das 8h às 18h. Por aqui, respondo a qualquer hora.',
  },
  {
    title: 'Formas de pagamento',
    keywords: [
      'pix',
      'cartão',
      'boleto',
      'pagar',
      'parcelar',
      'forma',
      'formas',
      'formas de pagamento',
    ],
    text: 'Você pode pagar com PIX, boleto ou cartão em até 6 vezes.',
  },
  {
    title: 'Segunda via',
    keywords: [
      'segunda via',
      '2 via',
      'boleto vencido',
      'reemitir',
      'perdi o boleto',
    ],
    text: 'A segunda via sai com a data de hoje e vale por 3 dias. Na versão real, eu enviaria o arquivo aqui.',
  },
  {
    title: 'Falar com uma pessoa',
    keywords: [
      'pessoa',
      'atendente',
      'humano',
      'falar com alguém',
      'falar com uma pessoa',
      'reclamação',
    ],
    text: 'Esta é uma demonstração, então não há atendentes. Em um sistema real, a conversa iria para a fila da equipe.',
  },
];

/** Preenche o banco vazio com dados fictícios. Não altera nada se já houver registros. */
@Injectable()
export class SeedService implements OnApplicationBootstrap {
  constructor(
    @InjectRepository(Reply)
    private replyRepository: Repository<Reply>,
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    if ((await this.replyRepository.count()) === 0) {
      await this.replyRepository.save(REPLIES);
    }
    if ((await this.paymentRepository.count()) === 0) {
      await this.paymentRepository.save([
        {
          batch: '1001',
          amount: 189.9,
          dueDate: this.daysFromNow(-20),
          paidAt: this.daysFromNow(-22),
        },
        {
          batch: '1002',
          amount: 320,
          dueDate: this.daysFromNow(7),
          paidAt: null,
        },
        {
          batch: '1003',
          amount: 75.5,
          dueDate: this.daysFromNow(-4),
          paidAt: null,
        },
      ]);
    }
  }

  private daysFromNow(days: number): string {
    return new Date(Date.now() + days * 24 * 60 * 60 * 1000)
      .toISOString()
      .substring(0, 10);
  }
}
