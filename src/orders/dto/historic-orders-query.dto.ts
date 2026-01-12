import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsEnum, IsDateString, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export enum OrderTypeFilter {
  BUY = 'BUY',
  SELL = 'SELL',
}

export class HistoricOrdersQueryDto {
  @ApiProperty({
    description: 'Filter by order type',
    enum: OrderTypeFilter,
    required: false,
  })
  @IsOptional()
  @IsEnum(OrderTypeFilter)
  orderType?: OrderTypeFilter;

  @ApiProperty({
    description: 'Start date for filtering orders (ISO date string)',
    required: false,
    example: '2024-01-01',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({
    description: 'End date for filtering orders (ISO date string)',
    required: false,
    example: '2024-01-31',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({
    description: 'Page number (for pagination)',
    required: false,
    default: 1,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiProperty({
    description: 'Number of items per page',
    required: false,
    default: 10,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;
}

