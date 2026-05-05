import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('expenses')
export class ExpenseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 10 })
  date: string;

  @Column({ type: 'varchar', length: 255 })
  product: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'real' })
  quantity: number;

  @Column({ type: 'real', name: 'unit_cost' })
  unitCost: number;

  @Column({ type: 'real', name: 'total_cost' })
  totalCost: number;

  @Column({ type: 'varchar', length: 120, name: 'expense_type' })
  expenseType: string;
}
