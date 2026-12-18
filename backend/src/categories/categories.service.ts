import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';

@Injectable()
export class CategoriesService {
  constructor(@InjectRepository(Category) private readonly repository: Repository<Category>) {}

  async create(dto: CreateCategoryDto): Promise<Category> {
    const exists = await this.repository.findOneBy({ name: dto.name });
    if (exists) throw new ConflictException('Ya existe una categoría con ese nombre.');
    return this.repository.save(this.repository.create(dto));
  }

  findAll(): Promise<Category[]> { return this.repository.find({ order: { name: 'ASC' } }); }

  async remove(id: number): Promise<void> {
    const category = await this.repository.findOne({ where: { id }, relations: { transactions: true } });
    if (!category) throw new NotFoundException('Categoría no encontrada.');
    if (category.transactions.length) throw new ConflictException('No se puede eliminar una categoría que tiene movimientos asociados.');
    await this.repository.remove(category);
  }
}
