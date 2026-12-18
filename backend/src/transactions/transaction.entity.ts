import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Category } from '../categories/category.entity';

export enum TransactionType { INCOME = 'income', EXPENSE = 'expense' }
@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn() id: number;
  @Column({ type: 'varchar', length: 10 }) type: TransactionType;
  @Column({ type: 'integer', name: 'amount_cents' }) amountCents: number;
  @Column({ length: 120 }) description: string;
  @Column({ type: 'date' }) date: string;
  @ManyToOne(() => Category, (category) => category.transactions, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'category_id' }) category: Category;
  @Column({ name: 'category_id' }) categoryId: number;
}
