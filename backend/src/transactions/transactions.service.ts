import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { Category, CategoryType } from '../categories/category.entity';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { Transaction, TransactionType } from './transaction.entity';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction) private readonly transactions: Repository<Transaction>,
    @InjectRepository(Category) private readonly categories: Repository<Category>,
  ) {}

  private toResponse(item: Transaction) {
    return { ...item, amount: item.amountCents / 100, amountCents: undefined };
  }

  async create(dto: CreateTransactionDto) {
    const category = await this.categories.findOneBy({ id: dto.categoryId });
    if (!category) throw new NotFoundException('Categoría no encontrada.');
    const expected = dto.type === TransactionType.INCOME ? CategoryType.INCOME : CategoryType.EXPENSE;
    if (category.type !== expected) throw new BadRequestException('El tipo de categoría no coincide con el movimiento.');
    const saved = await this.transactions.save(this.transactions.create({
      ...dto, amountCents: Math.round(dto.amount * 100), category,
    }));
    return this.toResponse(saved);
  }

  async findAll(from?: string, to?: string) {
    const where = from && to ? { date: Between(from, to) } : {};
    const items = await this.transactions.find({ where, relations: { category: true }, order: { date: 'DESC', id: 'DESC' } });
    return items.map((item) => this.toResponse(item));
  }

  async update(id: number, dto: UpdateTransactionDto) {
    const current = await this.transactions.findOne({ where: { id }, relations: { category: true } });
    if (!current) throw new NotFoundException('Movimiento no encontrado.');
    const type = dto.type ?? current.type;
    const categoryId = dto.categoryId ?? current.categoryId;
    const category = await this.categories.findOneBy({ id: categoryId });
    if (!category) throw new NotFoundException('Categoría no encontrada.');
    const expected = type === TransactionType.INCOME ? CategoryType.INCOME : CategoryType.EXPENSE;
    if (category.type !== expected) throw new BadRequestException('El tipo de categoría no coincide con el movimiento.');
    Object.assign(current, dto, { category, categoryId, type });
    if (dto.amount !== undefined) current.amountCents = Math.round(dto.amount * 100);
    return this.toResponse(await this.transactions.save(current));
  }

  async remove(id: number): Promise<void> {
    const result = await this.transactions.delete(id);
    if (!result.affected) throw new NotFoundException('Movimiento no encontrado.');
  }
}
