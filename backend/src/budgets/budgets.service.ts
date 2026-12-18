import { ConflictException, Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category, CategoryType } from '../categories/category.entity';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { Budget } from './budget.entity';
@Injectable()
export class BudgetsService {
  constructor(@InjectRepository(Budget) private readonly budgets: Repository<Budget>, @InjectRepository(Category) private readonly categories: Repository<Category>) {}
  async create(dto: CreateBudgetDto) {
    const category = await this.categories.findOneBy({ id: dto.categoryId });
    if (!category) throw new NotFoundException('Categoría no encontrada.');
    if (category.type !== CategoryType.EXPENSE) throw new BadRequestException('El presupuesto debe asociarse a una categoría de gasto.');
    if (await this.budgets.findOneBy({ categoryId: dto.categoryId, month: dto.month })) throw new ConflictException('Ya existe un presupuesto para esa categoría y mes.');
    const budget = await this.budgets.save(this.budgets.create({ ...dto, category, limitCents: Math.round(dto.limit * 100) }));
    return { id: budget.id, category, month: budget.month, limit: budget.limitCents / 100 };
  }
  async findAll(month?: string) {
    const items = await this.budgets.find({ where: month ? { month } : {}, relations: { category: true }, order: { month: 'DESC' } });
    return items.map((b) => ({ id: b.id, category: b.category, month: b.month, limit: b.limitCents / 100 }));
  }
  async remove(id: number) { const result = await this.budgets.delete(id); if (!result.affected) throw new NotFoundException('Presupuesto no encontrado.'); }
}
