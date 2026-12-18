import { IsInt, IsNumber, IsPositive, Matches, Min } from 'class-validator';
import { Type } from 'class-transformer';
export class CreateBudgetDto {
  @Type(() => Number) @IsInt() @Min(1) categoryId: number;
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/) month: string;
  @Type(() => Number) @IsNumber({ maxDecimalPlaces: 2 }) @IsPositive() limit: number;
}
