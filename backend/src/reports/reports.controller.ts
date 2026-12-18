import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
@ApiTags('Reportes')
@Controller('reports')
export class ReportsController {
  constructor(private readonly service: ReportsService) {}
  private validateMonth(month: string) { if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month ?? '')) throw new BadRequestException('El parámetro month debe tener formato YYYY-MM.'); }
  @Get('monthly') monthly(@Query('month') month: string) { this.validateMonth(month); return this.service.monthly(month); }
  @Get('categories') byCategory(@Query('month') month: string) { this.validateMonth(month); return this.service.byCategory(month); }
}
