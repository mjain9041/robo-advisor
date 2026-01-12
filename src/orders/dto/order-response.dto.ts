import { ApiProperty } from '@nestjs/swagger';

export class StockOrderDto {
  @ApiProperty({ description: 'Stock symbol', example: 'AAPL' })
  symbol: string;

  @ApiProperty({ description: 'Amount allocated for this stock', example: 60.0 })
  amount: number;

  @ApiProperty({ description: 'Number of shares to purchase/sell', example: 0.399 })
  quantity: number;

  @ApiProperty({ description: 'Price per share used for calculation', example: 150.5 })
  price: number;
}

export class OrderResponseDto {
  @ApiProperty({ description: 'Order ID', example: '507f1f77bcf86cd799439011' })
  orderId: string;

  @ApiProperty({ description: 'Type of order', example: 'BUY' })
  orderType: string;

  @ApiProperty({ description: 'Total amount', example: 100 })
  totalAmount: number;

  @ApiProperty({
    description: 'Breakdown of orders for each stock',
    type: [StockOrderDto],
  })
  orderBreakdown: StockOrderDto[];

  @ApiProperty({ description: 'When the order should be executed (ISO date string)', example: '2024-01-15T09:30:00.000Z' })
  executionDate: string;

  @ApiProperty({ description: 'Response time in milliseconds', example: 45.2 })
  responseTimeMs: number;
}

