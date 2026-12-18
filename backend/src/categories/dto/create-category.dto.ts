import { IsEnum, IsHexColor, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { CategoryType } from '../category.entity';

export class CreateCategoryDto {
  @IsString() @IsNotEmpty() @MaxLength(80) name: string;
  @IsEnum(CategoryType) type: CategoryType;
  @IsOptional() @IsHexColor() color?: string;
}
