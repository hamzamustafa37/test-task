# Shopify Sync Test - Node.js Integration

A Node.js application that demonstrates Shopify Admin API integration with inventory sync and order management functionality.

## Overview

This project simulates a sync application between a custom backend and Shopify, implementing:

- ✅ **Inventory Updates**: Update product inventory and metafields via Shopify Admin API
- ✅ **Order Confirmation**: Handle order confirmation data and log to mock backend
- ✅ **Product Information**: Read product metafields and shipping information (bonus feature)
- 🔄 **Mock API Support**: Fully functional with mock data (no live Shopify store required)
- 📝 **Comprehensive Logging**: Winston-based logging system
- ✨ **Input Validation**: Joi schema validation for all endpoints
- 🛡️ **Security**: Helmet.js security headers and CORS protection

## Project Structure

```
shopify-sync-test/
├── src/
│   ├── server.js              # Main Express server
│   ├── config/
│   │   └── shopify.js         # Shopify API configuration
│   ├── controllers/
│   │   ├── inventory.js       # Inventory sync controller
│   │   ├── orders.js          # Order management controller
│   │   └── products.js        # Product information controller
│   ├── services/
│   │   ├── shopifyService.js  # Shopify API service layer
│   │   └── mockBackend.js     # Mock backend simulation
│   ├── middleware/
│   │   └── validation.js      # Request validation middleware
│   ├── utils/
│   │   └── logger.js          # Winston logger configuration
│   └── mock/
│       ├── shopifyResponses.js # Mock Shopify API responses
│       └── sampleData.js      # Sample payloads and data
├── tests/
│   └── api.test.js            # API endpoint tests
├── .env.example               # Environment variables template
├── package.json
└── README.md
```

## Installation & Setup

1. **Clone and install dependencies:**
```bash
cd shopify-sync-test
npm install
```

2. **Environment Configuration:**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Run the application:**
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000`

## API Endpoints

### 1. Inventory Sync Endpoint
**POST** `/api/inventory/sync`

Updates Shopify product inventory and metafields based on inventory data.

**Request Body:**
```json
{
  "VariantId": "123456789",
  "ProductId": "11223344",
  "AvailableForPreOrder": true,
  "MinDaysToShipPreOrder": 10,
  "MaxDaysToShipPreOrder": 20,
  "TotalOnHandQuantity": 0
}
```

**Response:**
```json
{
  "success": true,
  "message": "Inventory updated successfully",
  "data": {
    "variantId": "123456789",
    "inventoryUpdated": true,
    "metafieldsUpdated": true
  }
}
```

### 2. Order Confirmation Endpoint
**POST** `/api/orders/confirm`

Handles order confirmation data and logs to backend system.

**Request Body:**
```json
{
  "orderId": "ORDER-2024-001",
  "customerId": "CUST-123",
  "items": [
    {
      "productId": "11223344",
      "variantId": "123456789",
      "quantity": 2,
      "price": 29.99
    }
  ],
  "totalAmount": 59.98,
  "currency": "USD",
  "shippingAddress": {
    "name": "John Doe",
    "address1": "123 Main St",
    "city": "Toronto",
    "province": "ON",
    "country": "CA",
    "zip": "M5V 1A1"
  }
}
```

### 3. Product Information Endpoint (Bonus)
**GET** `/api/products/:productId/details`

Retrieves product metafields and shipping information.

**Response:**
```json
{
  "success": true,
  "data": {
    "productId": "11223344",
    "title": "Sample Product",
    "metafields": {
      "preorder_info": {
        "min_days": 10,
        "max_days": 20,
        "available": true
      }
    },
    "shippingInfo": {
      "weight": 1.5,
      "dimensions": "10x8x2",
      "shippingClass": "standard"
    }
  }
}
```

## Architecture & Approach

### Service Layer Pattern
- **Controllers**: Handle HTTP requests/responses
- **Services**: Business logic and external API calls
- **Mock Services**: Simulate Shopify API responses for testing

### Error Handling
- Comprehensive error handling with proper HTTP status codes
- Detailed error logging with Winston
- Graceful fallbacks for API failures

### Validation
- Joi schema validation for all incoming requests
- Type safety and data integrity checks
- Detailed validation error messages

### Mock API Integration
The application includes a complete mock implementation of Shopify Admin API:

- **Inventory Management**: Simulates inventory level updates
- **Metafields API**: Mock metafield creation and retrieval
- **Products API**: Product information and variant management
- **Realistic Responses**: Mock data matches actual Shopify API structure

## Configuration

### Environment Variables (.env)
```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Shopify Configuration (for real API usage)
SHOPIFY_STORE_URL=your-store.myshopify.com
SHOPIFY_ACCESS_TOKEN=your-access-token

# API Configuration
USE_MOCK_API=true
LOG_LEVEL=info
```

### Mock vs Real API Usage

**Mock Mode (Default):**
- Set `USE_MOCK_API=true`
- No Shopify credentials required
- Fully functional for testing and demonstration

**Real Shopify API:**
- Set `USE_MOCK_API=false`
- Provide valid `SHOPIFY_STORE_URL` and `SHOPIFY_ACCESS_TOKEN`
- Requires Shopify Partner account and development store

## Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Lint code
npm run lint
```

## Key Features Demonstrated

### 1. Shopify Admin API Integration
- Product variant inventory updates
- Metafields management for custom data
- Error handling for API rate limits and failures

### 2. Sync Logic Implementation
- Inventory level synchronization
- Pre-order status management
- Shipping timeframe calculations

### 3. Scalable Architecture
- Modular service-based design
- Configurable mock/real API usage
- Comprehensive logging and monitoring

### 4. Production-Ready Code
- Input validation and sanitization
- Security headers and CORS protection
- Environment-based configuration
- Comprehensive error handling

## Sample Usage

### Test Inventory Sync:
```bash
curl -X POST http://localhost:3000/api/inventory/sync \
  -H "Content-Type: application/json" \
  -d '{
    "VariantId": "123456789",
    "ProductId": "11223344",
    "AvailableForPreOrder": true,
    "MinDaysToShipPreOrder": 10,
    "MaxDaysToShipPreOrder": 20,
    "TotalOnHandQuantity": 25
  }'
```

### Test Order Confirmation:
```bash
curl -X POST http://localhost:3000/api/orders/confirm \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "ORDER-2024-001",
    "customerId": "CUST-123",
    "items": [{"productId": "11223344", "variantId": "123456789", "quantity": 2, "price": 29.99}],
    "totalAmount": 59.98,
    "currency": "USD"
  }'
```

### Get Product Details:
```bash
curl http://localhost:3000/api/products/11223344/details
```

## Technical Decisions

1. **Express.js**: Lightweight, mature framework with excellent ecosystem
2. **Axios**: Robust HTTP client with interceptors and retry logic
3. **Joi**: Comprehensive validation library with detailed error messages
4. **Winston**: Professional logging with multiple transports
5. **Mock Services**: Enable testing without external dependencies

## Next Steps & Enhancements

- **Database Integration**: Add MongoDB/PostgreSQL for persistent storage
- **Queue System**: Implement Redis/Bull for background job processing
- **Webhooks**: Add Shopify webhook handling for real-time updates
- **Monitoring**: Add Prometheus metrics and health checks
- **Authentication**: Implement API key or JWT authentication 