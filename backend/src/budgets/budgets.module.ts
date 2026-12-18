import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from '../categories/category.entity';
import { Budget } from './budget.entity';
import { BudgetsController } from './budgets.controller';
import { BudgetsService } from './budgets.service';
@Module({ imports: [TypeOrmModule.forFeature([Budget, Category])], controllers: [BudgetsController], providers: [BudgetsService] })
export class BudgetsModule {}
