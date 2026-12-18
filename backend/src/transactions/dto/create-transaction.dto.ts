import { IsDateString, IsEnum, IsInt, IsNumber, IsPositive, IsString, MaxLength, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { TransactionType } from '../transaction.entity';

export class CreateTransactionDto {
  @IsEnum(TransactionType) type: TransactionType;
  @Type(() => Number) @IsNumber({ maxDecimalPlaces: 2 }) @IsPositive() amount: number;
  @IsString() @MaxLength(120) description: string;
  @IsDateString() date: string;
  @Type(() => Number) @IsInt() @Min(1) categoryId: number;
}
