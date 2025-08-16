const request = require('supertest');
const app = require('../src/server');
const { sampleInventorySync, sampleOrderConfirmation } = require('../src/mock/sampleData');

describe('Shopify Sync API', () => {
  
  describe('GET /', () => {
    it('should return API documentation', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);
      
      expect(response.body).toHaveProperty('name', 'Shopify Sync Test API');
      expect(response.body).toHaveProperty('endpoints');
    });
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);
      
      expect(response.body).toHaveProperty('status', 'healthy');
      expect(response.body).toHaveProperty('mockMode', true);
    });
  });

  describe('POST /api/inventory/sync', () => {
    it('should sync inventory successfully with valid data', async () => {
      const response = await request(app)
        .post('/api/inventory/sync')
        .send(sampleInventorySync)
        .expect(200);
      
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('message', 'Inventory updated successfully');
      expect(response.body.data).toHaveProperty('variantId', sampleInventorySync.VariantId);
      expect(response.body.data).toHaveProperty('inventoryUpdated', true);
      expect(response.body.data).toHaveProperty('metafieldsUpdated', true);
    });

    it('should reject invalid inventory data', async () => {
      const invalidData = {
        VariantId: "123456789",
        // Missing required fields
      };

      const response = await request(app)
        .post('/api/inventory/sync')
        .send(invalidData)
        .expect(400);
      
      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('message', 'Validation error');
    });

    it('should handle negative quantity', async () => {
      const invalidData = {
        ...sampleInventorySync,
        TotalOnHandQuantity: -5
      };

      const response = await request(app)
        .post('/api/inventory/sync')
        .send(invalidData)
        .expect(400);
      
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('POST /api/orders/confirm', () => {
    it('should confirm order successfully with valid data', async () => {
      const response = await request(app)
        .post('/api/orders/confirm')
        .send(sampleOrderConfirmation)
        .expect(200);
      
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('message', 'Order confirmed successfully');
      expect(response.body.data).toHaveProperty('orderId', sampleOrderConfirmation.orderId);
      expect(response.body.data).toHaveProperty('status', 'confirmed');
      expect(response.body.backend).toHaveProperty('logged', true);
    });

    it('should reject order with empty items', async () => {
      const invalidOrder = {
        orderId: "ORDER-2024-TEST",
        customerId: "CUST-TEST",
        items: [],
        totalAmount: 0,
        currency: "USD"
      };

      const response = await request(app)
        .post('/api/orders/confirm')
        .send(invalidOrder)
        .expect(400);
      
      expect(response.body).toHaveProperty('success', false);
    });

    it('should handle order with minimal required data', async () => {
      const minimalOrder = {
        orderId: "ORDER-2024-MINIMAL",
        customerId: "CUST-MINIMAL",
        items: [
          {
            productId: "11223344",
            variantId: "123456789",
            quantity: 1,
            price: 29.99
          }
        ],
        totalAmount: 29.99
      };

      const response = await request(app)
        .post('/api/orders/confirm')
        .send(minimalOrder)
        .expect(200);
      
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data.currency).toBe('USD'); // Should default to USD
    });
  });

  describe('GET /api/products/:productId/details', () => {
    it('should return product details', async () => {
      const productId = '11223344';
      const response = await request(app)
        .get(`/api/products/${productId}/details`)
        .expect(200);
      
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('productId', productId);
      expect(response.body.data).toHaveProperty('title');
      expect(response.body.data).toHaveProperty('metafields');
      expect(response.body.data).toHaveProperty('shippingInfo');
    });

    it('should validate product ID parameter', async () => {
      const response = await request(app)
        .get('/api/products//details') // Empty product ID
        .expect(404);
    });
  });

  describe('Error Handling', () => {
    it('should return 404 for unknown endpoints', async () => {
      const response = await request(app)
        .get('/api/unknown-endpoint')
        .expect(404);
      
      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('message', 'Endpoint not found');
    });

    it('should handle malformed JSON', async () => {
      const response = await request(app)
        .post('/api/inventory/sync')
        .set('Content-Type', 'application/json')
        .send('{ invalid json }')
        .expect(400);
    });
  });
});

// Clean up after tests
afterAll(async () => {
  // Close any open connections
  await new Promise(resolve => setTimeout(resolve, 500));
}); 