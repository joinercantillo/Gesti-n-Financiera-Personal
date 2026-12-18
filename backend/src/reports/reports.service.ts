import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction, TransactionType } from '../transactions/transaction.entity';
@Injectable()
export class ReportsService {
  constructor(@InjectRepository(Transaction) private readonly transactions: Repository<Transaction>) {}
  async monthly(month: string) {
    const rows = await this.transactions.createQueryBuilder('t')
      .select('t.type', 'type').addSelect('SUM(t.amountCents)', 'totalCents')
      .where("strftime('%Y-%m', t.date) = :month", { month }).groupBy('t.type').getRawMany();
    const totals = { income: 0, expense: 0 };
    for (const row of rows) totals[row.type as TransactionType] = Number(row.totalCents) / 100;
    return { month, income: totals.income, expenses: totals.expense, balance: totals.income - totals.expense };
  }
  async byCategory(month: string) {
    const rows = await this.transactions.createQueryBuilder('t')
      .innerJoin('t.category', 'c').select('c.id', 'categoryId').addSelect('c.name', 'category')
      .addSelect('t.type', 'type').addSelect('SUM(t.amountCents)', 'totalCents')
      .where("strftime('%Y-%m', t.date) = :month", { month }).groupBy('c.id').addGroupBy('t.type').getRawMany();
    return rows.map((r) => ({ categoryId: Number(r.categoryId), category: r.category, type: r.type, total: Number(r.totalCents) / 100 }));
  }
}
