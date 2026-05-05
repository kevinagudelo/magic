import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('incomes')
export class IncomeEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 10 })
  date: string;

  @Column({ type: 'varchar', length: 255 })
  product: string;

  @Column({ type: 'real', name: 'quantity_sold' })
  quantitySold: number;

  @Column({ type: 'real', name: 'unit_price' })
  unitPrice: number;

  @Column({ type: 'real', name: 'total_sale' })
  totalSale: number;

  @Column({ type: 'varchar', length: 120, name: 'payment_method' })
  paymentMethod: string;
}
