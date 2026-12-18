import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { BudgetsService } from './budgets.service';
@ApiTags('Presupuestos')
@Controller('budgets')
export class BudgetsController {
  constructor(private readonly service: BudgetsService) {}
  @Post() create(@Body() dto: CreateBudgetDto) { return this.service.create(dto); }
  @Get() findAll(@Query('month') month?: string) { return this.service.findAll(month); }
  @Delete(':id') remove(@Param('id', ParseIntPipe) id: number) { return this.service.remove(id); }
}
