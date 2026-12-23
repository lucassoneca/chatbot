import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/** Uma resposta pronta e as palavras que levam até ela. */
@Entity('tab_resposta')
export class Reply {
  @PrimaryGeneratedColumn({ name: 'id_resposta' })
  id: number;

  @Column({ name: 'tx_titulo', type: 'varchar', length: 60 })
  title: string;

  @Column({ name: 'tx_palavras', type: 'simple-json' })
  keywords: string[];

  @Column({ name: 'tx_resposta', type: 'varchar', length: 600 })
  text: string;
}
