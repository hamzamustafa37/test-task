const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const logger = require('./utils/logger');

dotenv.config();

const inventoryController = require('./controllers/inventory');
const ordersController = require('./controllers/orders');
const productsController = require('./controllers/products');

const validation = require('./middleware/validation');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path} - ${req.ip}`);
  next();
});

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    mockMode: process.env.USE_MOCK_API === 'true'
  });
});

app.get('/', (req, res) => {
  res.json({
    name: 'Shopify Sync Test API',
    version: '1.0.0',
    description: 'Node.js Shopify integration sync application',
    endpoints: {
      'POST /api/inventory/sync': 'Update product inventory and metafields',
      'POST /api/orders/confirm': 'Handle order confirmation data',
      'GET /api/products/:productId/details': 'Get product metafields and shipping info',
      'GET /health': 'Health check endpoint'
    },
    documentation: 'See README.md for detailed API documentation'
  });
});

app.post('/api/inventory/sync', 
  validation.validateInventorySync, 
  inventoryController.syncInventory
);

app.post('/api/orders/confirm', 
  validation.validateOrderConfirmation, 
  ordersController.confirmOrder
);

app.get('/api/products/:productId/details', 
  validation.validateProductId, 
  productsController.getProductDetails
);

app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    path: req.originalUrl,
    method: req.method
  });
});

app.use((error, req, res, next) => {
  logger.error('Unhandled error:', error);
  
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON format',
      error: 'Request body contains malformed JSON'
    });
  }
  
  if (error.isJoi) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      details: error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }))
    });
  }

  if (error.isAxiosError) {
    return res.status(error.response?.status || 500).json({
      success: false,
      message: 'External API error',
      error: error.response?.data || error.message
    });
  }

  res.status(500).json({
    success: false,
    message: 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { error: error.message })
  });
});

app.listen(PORT, () => {
  logger.info(`🚀 Shopify Sync Test server running on port ${PORT}`);
  logger.info(`📝 API Documentation available at http://localhost:${PORT}`);
  logger.info(`🔧 Mock mode: ${process.env.USE_MOCK_API === 'true' ? 'Enabled' : 'Disabled'}`);
  logger.info(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});

process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});

module.exports = app; 