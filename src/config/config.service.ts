import { Injectable } from '@nestjs/common';

@Injectable()
export class ConfigService {
  // Configurable number of decimal places for share quantities
  // Can be changed via environment variable or default to 3
  getDecimalPlaces(): number {
    return parseInt(process.env.DECIMAL_PLACES || '3', 10);
  }

  // Default stock price if not provided
  getDefaultStockPrice(): number {
    return parseFloat(process.env.DEFAULT_STOCK_PRICE || '100');
  }
}

