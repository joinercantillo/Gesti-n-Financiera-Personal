import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Transaction } from '../transactions/transaction.entity';

export enum CategoryType { INCOME = 'income', EXPENSE = 'expense' }

@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn() id: number;
  @Column({ length: 80, unique: true }) name: string;
  @Column({ type: 'varchar', length: 10 }) type: CategoryType;
  @Column({ length: 7, nullable: true }) color?: string;
  @OneToMany(() => Transaction, (transaction) => transaction.category)
  transactions: Transaction[];
}
