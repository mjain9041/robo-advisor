import { Controller, Get, Post, Body, Query, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderResponseDto } from './dto/order-response.dto';
import { HistoricOrdersQueryDto } from './dto/historic-orders-query.dto';

@ApiTags('orders')
@Controller('orders')
export class OrdersController {
  private readonly logger = new Logger(OrdersController.name);

  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new order',
    description:
      'Splits a total investment amount across a model portfolio and returns the breakdown of amounts and quantities for each stock. Supports both BUY and SELL operations.',
  })
  @ApiResponse({
    status: 201,
    description: 'Order created successfully',
    type: OrderResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  async createOrder(@Body() createOrderDto: CreateOrderDto): Promise<OrderResponseDto> {
    const startTime = Date.now();
    this.logger.log(`Creating order: ${createOrderDto.orderType} for $${createOrderDto.totalAmount}`);
    
    const result = await this.ordersService.createOrder(createOrderDto);
    
    const totalTime = Date.now() - startTime;
    this.logger.log(`Total request processing time: ${totalTime}ms`);
    
    return result;
  }

  @Get('history')
  @ApiOperation({
    summary: 'Get historic orders',
    description:
      'Retrieves historic orders with optional filtering by order type, date range, and pagination.',
  })
  @ApiResponse({
    status: 200,
    description: 'Historic orders retrieved successfully',
  })
  async getHistoricOrders(@Query() query: HistoricOrdersQueryDto) {
    const startTime = Date.now();
    this.logger.log(`Retrieving historic orders with filters: ${JSON.stringify(query)}`);
    
    const result = await this.ordersService.getHistoricOrders(query);
    
    const totalTime = Date.now() - startTime;
    this.logger.log(`Total request processing time: ${totalTime}ms`);
    
    return result;
  }
}

