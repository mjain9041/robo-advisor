import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, OrderDocument } from './schemas/order.schema';
import { CreateOrderDto, OrderType } from './dto/create-order.dto';
import { OrderResponseDto } from './dto/order-response.dto';
import { HistoricOrdersQueryDto } from './dto/historic-orders-query.dto';
import { ConfigService } from '../config/config.service';
import { getNextMarketOpenDate, formatExecutionTime } from './utils/market-hours.util';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    private configService: ConfigService,
  ) {}

  async createOrder(createOrderDto: CreateOrderDto): Promise<OrderResponseDto> {
    const startTime = Date.now();

    // Validate portfolio percentages sum to 100
    const totalPercentage = createOrderDto.modelPortfolio.reduce(
      (sum, stock) => sum + stock.percentage,
      0,
    );
    if (Math.abs(totalPercentage - 100) > 0.01) {
      throw new Error(`Portfolio percentages must sum to 100. Current sum: ${totalPercentage}`);
    }

    // Calculate order breakdown
    const orderBreakdown = createOrderDto.modelPortfolio.map((stock) => {
      const amount = (createOrderDto.totalAmount * stock.percentage) / 100;
      const price = stock.marketPrice || this.configService.getDefaultStockPrice();
      const quantity = this.roundToDecimalPlaces(amount / price);

      return {
        symbol: stock.symbol,
        amount: this.roundToDecimalPlaces(amount, 2),
        quantity,
        price,
      };
    });

    // Determine execution date (next market open)
    const executionDate = getNextMarketOpenDate();
    const executionTime = formatExecutionTime(executionDate);

    // Save order to database
    const order = new this.orderModel({
      orderType: createOrderDto.orderType,
      totalAmount: createOrderDto.totalAmount,
      modelPortfolio: createOrderDto.modelPortfolio,
      orderBreakdown,
      executionDate,
      executionTime,
    });

    const savedOrder = await order.save();

    const responseTime = Date.now() - startTime;
    this.logger.log(`Order created in ${responseTime}ms`);

    return {
      orderId: savedOrder._id.toString(),
      orderType: savedOrder.orderType,
      totalAmount: savedOrder.totalAmount,
      orderBreakdown: savedOrder.orderBreakdown,
      executionDate: savedOrder.executionTime,
      responseTimeMs: responseTime,
    };
  }

  async getHistoricOrders(query: HistoricOrdersQueryDto): Promise<{
    orders: OrderResponseDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    responseTimeMs: number;
  }> {
    const startTime = Date.now();

    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    // Build filter
    const filter: any = {};
    if (query.orderType) {
      filter.orderType = query.orderType;
    }
    if (query.startDate || query.endDate) {
      filter.executionDate = {};
      if (query.startDate) {
        filter.executionDate.$gte = new Date(query.startDate);
      }
      if (query.endDate) {
        filter.executionDate.$lte = new Date(query.endDate);
      }
    }

    // Execute query
    const [orders, total] = await Promise.all([
      this.orderModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).exec(),
      this.orderModel.countDocuments(filter).exec(),
    ]);

    const responseTime = Date.now() - startTime;
    this.logger.log(`Historic orders retrieved in ${responseTime}ms`);

    return {
      orders: orders.map((order) => ({
        orderId: order._id.toString(),
        orderType: order.orderType,
        totalAmount: order.totalAmount,
        orderBreakdown: order.orderBreakdown,
        executionDate: order.executionTime,
        responseTimeMs: 0, // Not applicable for historic queries
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      responseTimeMs: responseTime,
    };
  }

  private roundToDecimalPlaces(value: number, decimalPlaces?: number): number {
    const places = decimalPlaces ?? this.configService.getDecimalPlaces();
    const multiplier = Math.pow(10, places);
    return Math.round(value * multiplier) / multiplier;
  }
}

