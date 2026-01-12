import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type OrderDocument = Order & Document;

@Schema({ timestamps: true })
export class Order {
  @Prop({ required: true })
  orderType: string; // 'BUY' or 'SELL'

  @Prop({ required: true })
  totalAmount: number;

  @Prop({ type: Array, required: true })
  modelPortfolio: Array<{
    symbol: string;
    percentage: number;
    marketPrice?: number;
  }>;

  @Prop({ type: Array, required: true })
  orderBreakdown: Array<{
    symbol: string;
    amount: number;
    quantity: number;
    price: number;
  }>;

  @Prop({ required: true })
  executionDate: Date;

  @Prop({ required: true })
  executionTime: string; // ISO string format
}

export const OrderSchema = SchemaFactory.createForClass(Order);

