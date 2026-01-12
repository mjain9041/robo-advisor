# Robo-Advisor Order Splitter API

A NestJS-based RESTful API for splitting investment orders across model portfolios. This API allows robo-advisors to automatically calculate the amount and quantity of stocks to purchase or sell based on portfolio allocations.

## Features

- **Order Splitting**: Automatically calculates order breakdowns based on model portfolio allocations
- **BUY/SELL Support**: Handles both purchase and sale operations
- **Market Price Priority**: Uses provided market prices or defaults to $100
- **Configurable Decimal Places**: Adjustable precision for share quantities (default: 3 decimal places)
- **Market Hours Logic**: Determines execution dates based on market hours (Monday-Friday)
- **Historic Orders**: Query and retrieve past orders with filtering and pagination
- **Swagger Documentation**: Interactive API documentation at `/api`
- **Performance Monitoring**: Response time logging for all operations
- **MongoDB Integration**: Persistent storage for orders

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (running on `mongodb://localhost:27017/`)
- npm or yarn

## Installation

1. Clone the repository and navigate to the project directory:
```bash
cd backendtask
```

2. Install dependencies:
```bash
npm install
```

3. Ensure MongoDB is running on `mongodb://localhost:27017/`

## Running the Application

### Development Mode
```bash
npm run start:dev
```

The application will start on `http://localhost:3000`

### Production Mode
```bash
npm run build
npm run start:prod
```

## API Documentation

Once the application is running, access Swagger documentation at:
- **Swagger UI**: http://localhost:3000/api

## Environment Variables

You can configure the following environment variables:

- `PORT`: Server port (default: 3000)
- `MONGODB_URI`: MongoDB connection string (default: `mongodb://localhost:27017/robo-advisor`)
- `DECIMAL_PLACES`: Number of decimal places for share quantities (default: 3)
- `DEFAULT_STOCK_PRICE`: Default stock price if not provided (default: 100)

Example `.env` file:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/robo-advisor
DECIMAL_PLACES=3
DEFAULT_STOCK_PRICE=100
```

## API Endpoints

### 1. Create Order

**POST** `/orders`

Creates a new order and splits it across the model portfolio.

**Request Body:**
```json
{
  "orderType": "BUY",
  "totalAmount": 100,
  "modelPortfolio": [
    {
      "symbol": "AAPL",
      "percentage": 60,
      "marketPrice": 150.50
    },
    {
      "symbol": "TSLA",
      "percentage": 40,
      "marketPrice": 250.75
    }
  ]
}
```

**Response:**
```json
{
  "orderId": "507f1f77bcf86cd799439011",
  "orderType": "BUY",
  "totalAmount": 100,
  "orderBreakdown": [
    {
      "symbol": "AAPL",
      "amount": 60.00,
      "quantity": 0.399,
      "price": 150.50
    },
    {
      "symbol": "TSLA",
      "amount": 40.00,
      "quantity": 0.160,
      "price": 250.75
    }
  ],
  "executionDate": "2024-01-15T09:30:00.000Z",
  "responseTimeMs": 45.2
}
```

**Example using cURL:**
```bash
curl -X POST http://localhost:3000/orders \
  -H "Content-Type: application/json" \
  -d '{
    "orderType": "BUY",
    "totalAmount": 100,
    "modelPortfolio": [
      {"symbol": "AAPL", "percentage": 60, "marketPrice": 150.50},
      {"symbol": "TSLA", "percentage": 40, "marketPrice": 250.75}
    ]
  }'
```

### 2. Get Historic Orders

**GET** `/orders/history`

Retrieves historic orders with optional filtering and pagination.

**Query Parameters:**
- `orderType` (optional): Filter by order type (`BUY` or `SELL`)
- `startDate` (optional): Start date for filtering (ISO date string)
- `endDate` (optional): End date for filtering (ISO date string)
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Example Request:**
```bash
curl "http://localhost:3000/orders/history?orderType=BUY&page=1&limit=10"
```

**Response:**
```json
{
  "orders": [
    {
      "orderId": "507f1f77bcf86cd799439011",
      "orderType": "BUY",
      "totalAmount": 100,
      "orderBreakdown": [...],
      "executionDate": "2024-01-15T09:30:00.000Z",
      "responseTimeMs": 0
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10,
  "totalPages": 1,
  "responseTimeMs": 12.5
}
```

## Request Examples

### Example 1: Basic Order with Default Prices
```json
{
  "orderType": "BUY",
  "totalAmount": 100,
  "modelPortfolio": [
    {"symbol": "AAPL", "percentage": 60},
    {"symbol": "TSLA", "percentage": 40}
  ]
}
```

### Example 2: Order with Market Prices
```json
{
  "orderType": "BUY",
  "totalAmount": 500,
  "modelPortfolio": [
    {"symbol": "AAPL", "percentage": 50, "marketPrice": 175.25},
    {"symbol": "GOOGL", "percentage": 30, "marketPrice": 140.50},
    {"symbol": "MSFT", "percentage": 20, "marketPrice": 380.75}
  ]
}
```

### Example 3: SELL Order
```json
{
  "orderType": "SELL",
  "totalAmount": 200,
  "modelPortfolio": [
    {"symbol": "AAPL", "percentage": 70, "marketPrice": 150.00},
    {"symbol": "TSLA", "percentage": 30, "marketPrice": 250.00}
  ]
}
```

## Testing

Run unit tests:
```bash
npm test
```

Run tests with coverage:
```bash
npm run test:cov
```

Run tests in watch mode:
```bash
npm run test:watch
```

## Project Structure

```
src/
├── main.ts                 # Application entry point
├── app.module.ts          # Root module
├── config/                # Configuration module
│   ├── config.module.ts
│   └── config.service.ts
└── orders/                # Orders module
    ├── orders.module.ts
    ├── orders.controller.ts
    ├── orders.service.ts
    ├── orders.service.spec.ts
    ├── dto/               # Data Transfer Objects
    │   ├── create-order.dto.ts
    │   ├── order-response.dto.ts
    │   └── historic-orders-query.dto.ts
    ├── schemas/           # MongoDB schemas
    │   └── order.schema.ts
    └── utils/             # Utility functions
        ├── market-hours.util.ts
        └── market-hours.util.spec.ts
```

## Libraries and Frameworks

- **@nestjs/core**: NestJS core framework
- **@nestjs/common**: Common NestJS utilities
- **@nestjs/mongoose**: MongoDB integration for NestJS
- **@nestjs/swagger**: OpenAPI/Swagger documentation
- **mongoose**: MongoDB ODM
- **class-validator**: DTO validation
- **class-transformer**: Object transformation
- **jest**: Testing framework
- **typescript**: TypeScript compiler

## Performance Monitoring

The API automatically logs response times for all operations:
- Order creation response times are logged in milliseconds
- Historic order query response times are logged
- Response times are included in API responses

Check the console output for performance metrics.

## Notes

- Portfolio percentages must sum to exactly 100
- Market prices are optional; default price of $100 is used if not provided
- Execution dates are calculated based on market hours (Monday-Friday, 9:30 AM - 4:00 PM ET)
- Orders are stored in MongoDB and persist across application restarts
- Decimal places for quantities are configurable via environment variable

