import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/** Pagamento que o cliente pode consultar pelo número do lote. Dados fictícios. */
@Entity('tab_pagamento')
export class Payment {
  @PrimaryGeneratedColumn({ name: 'id_pagamento' })
  id: number;

  @Column({ name: 'num_lote', type: 'varchar', length: 10, unique: true })
  batch: string;

  @Column({
    name: 'num_valor',
    type: 'numeric',
    precision: 12,
    scale: 2,
    // O PostgreSQL devolve numeric como texto
    transformer: {
      to: (valor: number) => valor,
      from: (valor: string) => Number(valor),
    },
  })
  amount: number;

  @Column({ name: 'dta_vencimento', type: 'date' })
  dueDate: string; // YYYY-MM-DD

  @Column({ name: 'dta_pagamento', type: 'date', nullable: true })
  paidAt: string | null;
}
