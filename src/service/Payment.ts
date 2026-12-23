import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from '../entity/Payment';

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
  ) {}

  /** Monta a frase com a situação do pagamento. Null se o lote não existir. */
  async describe(batch: string): Promise<string | null> {
    const payment = await this.paymentRepository.findOneBy({ batch });
    if (!payment) return null;

    const amount = payment.amount.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
    const start = `Lote ${batch}, no valor de ${amount}:`;
    if (payment.paidAt)
      return `${start} pago em ${this.formatDate(payment.paidAt)}. Está tudo certo.`;

    const today = new Date().toLocaleDateString('sv-SE', {
      timeZone: 'America/Sao_Paulo',
    }); // YYYY-MM-DD
    return payment.dueDate < today
      ? `${start} venceu em ${this.formatDate(payment.dueDate)} e ainda não foi pago.`
      : `${start} em aberto, com vencimento em ${this.formatDate(payment.dueDate)}.`;
  }

  private formatDate(date: string): string {
    return date.split('-').reverse().join('/');
  }
}
