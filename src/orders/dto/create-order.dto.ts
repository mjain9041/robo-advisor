import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsArray, ValidateNested, IsString, IsOptional, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export enum OrderType {
  BUY = 'BUY',
  SELL = 'SELL',
}

export class StockAllocationDto {
  @ApiProperty({
    description: 'Stock symbol (e.g., AAPL, TSLA)',
    example: 'AAPL',
  })
  @IsString()
  symbol: string;

  @ApiProperty({
    description: 'Percentage allocation in the portfolio (0-100)',
    example: 60,
    minimum: 0,
    maximum: 100,
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  percentage: number;

  @ApiProperty({
    description: 'Optional market price for the stock. If not provided, default price of $100 will be used',
    example: 150.50,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  marketPrice?: number;
}

export class CreateOrderDto {
  @ApiProperty({
    description: 'Type of order: BUY or SELL',
    enum: OrderType,
    example: OrderType.BUY,
  })
  @IsEnum(OrderType)
  orderType: OrderType;

  @ApiProperty({
    description: 'Total amount to invest or sell',
    example: 100,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  totalAmount: number;

  @ApiProperty({
    description: 'Model portfolio containing stocks with their allocations',
    type: [StockAllocationDto],
    example: [
      { symbol: 'AAPL', percentage: 60, marketPrice: 150.50 },
      { symbol: 'TSLA', percentage: 40, marketPrice: 250.75 },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StockAllocationDto)
  modelPortfolio: StockAllocationDto[];
}

