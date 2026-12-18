import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { Category } from '../categories/category.entity';
@Entity('budgets')
@Unique(['categoryId', 'month'])
export class Budget {
  @PrimaryGeneratedColumn() id: number;
  @Column({ name: 'category_id' }) categoryId: number;
  @ManyToOne(() => Category, { nullable: false, onDelete: 'RESTRICT' }) @JoinColumn({ name: 'category_id' }) category: Category;
  @Column({ length: 7 }) month: string;
  @Column({ name: 'limit_cents', type: 'integer' }) limitCents: number;
}
