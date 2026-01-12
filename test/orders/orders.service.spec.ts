import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { OrdersService } from '../../src/orders/orders.service';
import { Order } from '../../src/orders/schemas/order.schema';
import { ConfigService } from '../../src/config/config.service';
import { CreateOrderDto, OrderType } from '../../src/orders/dto/create-order.dto';
import { OrderTypeFilter } from '../../src/orders/dto/historic-orders-query.dto';

describe('OrdersService', () => {
  let service: OrdersService;
  let model: Model<Order>;
  let configService: ConfigService;

  const mockConfigService = {
    getDecimalPlaces: jest.fn(() => 3),
    getDefaultStockPrice: jest.fn(() => 100),
  };

  // Create a mock model class
  class MockOrderModel {
    constructor(private data: any) {}
    save = jest.fn().mockResolvedValue(this);
    static find = jest.fn();
    static countDocuments = jest.fn();
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        {
          provide: getModelToken(Order.name),
          useValue: MockOrderModel as any,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
    model = module.get<Model<Order>>(getModelToken(Order.name));
    configService = module.get<ConfigService>(ConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createOrder', () => {
    it('should create an order with correct breakdown', async () => {
      const createOrderDto: CreateOrderDto = {
        orderType: OrderType.BUY,
        totalAmount: 100,
        modelPortfolio: [
          { symbol: 'AAPL', percentage: 60 },
          { symbol: 'TSLA', percentage: 40 },
        ],
      };

      const mockSavedOrder = {
        _id: { toString: () => '507f1f77bcf86cd799439011' },
        orderType: 'BUY',
        totalAmount: 100,
        modelPortfolio: createOrderDto.modelPortfolio,
        orderBreakdown: [
          { symbol: 'AAPL', amount: 60, quantity: 0.6, price: 100 },
          { symbol: 'TSLA', amount: 40, quantity: 0.4, price: 100 },
        ],
        executionDate: new Date(),
        executionTime: new Date().toISOString(),
      };

      // Mock the model constructor
      const mockModelInstance = new MockOrderModel(mockSavedOrder);
      mockModelInstance.save = jest.fn().mockResolvedValue(mockSavedOrder);
      
      // Replace the orderModel in service
      (service as any).orderModel = jest.fn().mockImplementation(() => mockModelInstance);

      const result = await service.createOrder(createOrderDto);

      expect(result.orderType).toBe('BUY');
      expect(result.totalAmount).toBe(100);
      expect(result.orderBreakdown).toHaveLength(2);
      expect(result.orderBreakdown[0].symbol).toBe('AAPL');
      expect(result.orderBreakdown[0].amount).toBe(60);
      expect(result.orderBreakdown[0].quantity).toBe(0.6);
      expect(result.responseTimeMs).toBeGreaterThanOrEqual(0);
    });

    it('should use market price when provided', async () => {
      const createOrderDto: CreateOrderDto = {
        orderType: OrderType.BUY,
        totalAmount: 100,
        modelPortfolio: [
          { symbol: 'AAPL', percentage: 60, marketPrice: 150 },
          { symbol: 'TSLA', percentage: 40, marketPrice: 250 },
        ],
      };

      const mockSavedOrder = {
        _id: { toString: () => '507f1f77bcf86cd799439011' },
        orderType: 'BUY',
        totalAmount: 100,
        modelPortfolio: createOrderDto.modelPortfolio,
        orderBreakdown: [
          { symbol: 'AAPL', amount: 60, quantity: 0.4, price: 150 },
          { symbol: 'TSLA', amount: 40, quantity: 0.16, price: 250 },
        ],
        executionDate: new Date(),
        executionTime: new Date().toISOString(),
      };

      const mockModelInstance = new MockOrderModel(mockSavedOrder);
      mockModelInstance.save = jest.fn().mockResolvedValue(mockSavedOrder);
      (service as any).orderModel = jest.fn().mockImplementation(() => mockModelInstance);

      const result = await service.createOrder(createOrderDto);

      expect(result.orderBreakdown[0].price).toBe(150);
      expect(result.orderBreakdown[0].quantity).toBe(0.4);
      expect(result.orderBreakdown[1].price).toBe(250);
      expect(result.orderBreakdown[1].quantity).toBe(0.16);
    });

    it('should throw error if portfolio percentages do not sum to 100', async () => {
      const createOrderDto: CreateOrderDto = {
        orderType: OrderType.BUY,
        totalAmount: 100,
        modelPortfolio: [
          { symbol: 'AAPL', percentage: 60 },
          { symbol: 'TSLA', percentage: 30 }, // Sum is 90, not 100
        ],
      };

      await expect(service.createOrder(createOrderDto)).rejects.toThrow(
        'Portfolio percentages must sum to 100',
      );
    });

    it('should respect decimal places configuration', async () => {
      mockConfigService.getDecimalPlaces.mockReturnValue(7);

      const createOrderDto: CreateOrderDto = {
        orderType: OrderType.BUY,
        totalAmount: 100,
        modelPortfolio: [
          { symbol: 'AAPL', percentage: 100, marketPrice: 150 },
        ],
      };

      const mockSavedOrder = {
        _id: { toString: () => '507f1f77bcf86cd799439011' },
        orderType: 'BUY',
        totalAmount: 100,
        modelPortfolio: createOrderDto.modelPortfolio,
        orderBreakdown: [
          { symbol: 'AAPL', amount: 100, quantity: 0.6666667, price: 150 },
        ],
        executionDate: new Date(),
        executionTime: new Date().toISOString(),
      };

      const mockModelInstance = new MockOrderModel(mockSavedOrder);
      mockModelInstance.save = jest.fn().mockResolvedValue(mockSavedOrder);
      (service as any).orderModel = jest.fn().mockImplementation(() => mockModelInstance);

      const result = await service.createOrder(createOrderDto);

      // Check that quantity has up to 7 decimal places
      const quantityString = result.orderBreakdown[0].quantity.toString();
      const decimalPlaces = quantityString.split('.')[1]?.length || 0;
      expect(decimalPlaces).toBeLessThanOrEqual(7);
      expect(result.orderBreakdown[0].quantity).toBeCloseTo(0.6666667, 7);
    });
  });

  describe('getHistoricOrders', () => {
    it('should return paginated historic orders', async () => {
      const mockOrders = [
        {
          _id: { toString: () => '507f1f77bcf86cd799439011' },
          orderType: 'BUY',
          totalAmount: 100,
          orderBreakdown: [],
          executionTime: new Date().toISOString(),
        },
      ];

      const mockQuery = {
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(mockOrders),
      };

      MockOrderModel.find = jest.fn().mockReturnValue(mockQuery);
      MockOrderModel.countDocuments = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(1),
      });

      const query = { page: 1, limit: 10 };
      const result = await service.getHistoricOrders(query);

      expect(result.orders).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.responseTimeMs).toBeGreaterThanOrEqual(0);
    });

    it('should filter by order type', async () => {
      const mockQuery = {
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([]),
      };

      MockOrderModel.find = jest.fn().mockReturnValue(mockQuery);
      MockOrderModel.countDocuments = jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(0),
      });

      const query = { orderType: OrderTypeFilter.BUY };
      await service.getHistoricOrders(query);

      expect(MockOrderModel.find).toHaveBeenCalledWith({ orderType: OrderTypeFilter.BUY });
    });
  });
});

