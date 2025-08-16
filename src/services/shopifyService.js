const axios = require('axios');
const logger = require('../utils/logger');
const mockResponses = require('../mock/shopifyResponses');

class ShopifyService {
  constructor() {
    this.useMockAPI = process.env.USE_MOCK_API === 'true';
    this.baseURL = `https://${process.env.SHOPIFY_STORE_URL}/admin/api/2023-10`;
    this.accessToken = process.env.SHOPIFY_ACCESS_TOKEN;
    
    if (!this.useMockAPI && (!this.baseURL.includes('myshopify.com') || !this.accessToken)) {
      logger.warn('Shopify credentials not configured properly, falling back to mock API');
      this.useMockAPI = true;
    }

    this.apiClient = axios.create({
      baseURL: this.baseURL,
      headers: {
        'X-Shopify-Access-Token': this.accessToken,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });

    this.apiClient.interceptors.request.use(
      (config) => {
        logger.debug('Shopify API Request:', {
          method: config.method,
          url: config.url,
          data: config.data
        });
        return config;
      },
      (error) => {
        logger.error('Shopify API Request Error:', error);
        return Promise.reject(error);
      }
    );

    this.apiClient.interceptors.response.use(
      (response) => {
        logger.debug('Shopify API Response:', {
          status: response.status,
          url: response.config.url
        });
        return response;
      },
      (error) => {
        logger.error('Shopify API Response Error:', {
          status: error.response?.status,
          url: error.config?.url,
          message: error.response?.data || error.message
        });
        return Promise.reject(error);
      }
    );
  }

  async updateVariantInventory(variantId, quantity) {
    if (this.useMockAPI) {
      logger.info('Mock API: Updating variant inventory', { variantId, quantity });
      return mockResponses.updateInventoryResponse(variantId, quantity);
    }

    try {
      const variantResponse = await this.apiClient.get(`/variants/${variantId}.json`);
      const inventoryItemId = variantResponse.data.variant.inventory_item_id;

      const inventoryResponse = await this.apiClient.get(`/inventory_levels.json?inventory_item_ids=${inventoryItemId}`);
      const inventoryLevel = inventoryResponse.data.inventory_levels[0];

      if (!inventoryLevel) {
        throw new Error('No inventory level found for this variant');
      }

      const updateResponse = await this.apiClient.post('/inventory_levels/set.json', {
        location_id: inventoryLevel.location_id,
        inventory_item_id: inventoryItemId,
        available: quantity
      });

      logger.info('Successfully updated variant inventory', {
        variantId,
        inventoryItemId,
        quantity,
        locationId: inventoryLevel.location_id
      });

      return updateResponse.data;
    } catch (error) {
      logger.error('Failed to update variant inventory:', error);
      throw error;
    }
  }

  async updateProductMetafields(productId, metafields) {
    if (this.useMockAPI) {
      logger.info('Mock API: Updating product metafields', { productId, metafields });
      return mockResponses.updateMetafieldsResponse(productId, metafields);
    }

    try {
      const responses = [];
      
      for (const metafield of metafields) {
        const response = await this.apiClient.post(`/products/${productId}/metafields.json`, {
          metafield: {
            namespace: metafield.namespace,
            key: metafield.key,
            value: metafield.value,
            type: metafield.type || 'single_line_text_field'
          }
        });
        responses.push(response.data);
      }

      logger.info('Successfully updated product metafields', {
        productId,
        metafieldCount: metafields.length
      });

      return responses;
    } catch (error) {
      logger.error('Failed to update product metafields:', error);
      throw error;
    }
  }

  async getProductDetails(productId) {
    if (this.useMockAPI) {
      logger.info('Mock API: Getting product details', { productId });
      return mockResponses.getProductDetailsResponse(productId);
    }

    try {
      const productResponse = await this.apiClient.get(`/products/${productId}.json`);
      const product = productResponse.data.product;

      const metafieldsResponse = await this.apiClient.get(`/products/${productId}/metafields.json`);
      const metafields = metafieldsResponse.data.metafields;

      const formattedMetafields = {};
      metafields.forEach(metafield => {
        const key = `${metafield.namespace}.${metafield.key}`;
        formattedMetafields[key] = {
          value: metafield.value,
          type: metafield.type,
          id: metafield.id
        };
      });

      const result = {
        productId: product.id,
        title: product.title,
        handle: product.handle,
        vendor: product.vendor,
        productType: product.product_type,
        variants: product.variants.map(variant => ({
          id: variant.id,
          title: variant.title,
          price: variant.price,
          sku: variant.sku,
          inventory_quantity: variant.inventory_quantity,
          weight: variant.weight,
          weight_unit: variant.weight_unit
        })),
        metafields: formattedMetafields,
        shippingInfo: {
          weight: product.variants[0]?.weight,
          weight_unit: product.variants[0]?.weight_unit,
          requires_shipping: product.variants[0]?.requires_shipping
        }
      };

      logger.info('Successfully retrieved product details', { productId });
      return result;
    } catch (error) {
      logger.error('Failed to get product details:', error);
      throw error;
    }
  }

  async createOrder(orderData) {
    if (this.useMockAPI) {
      logger.info('Mock API: Creating order', { orderId: orderData.orderId });
      return mockResponses.createOrderResponse(orderData);
    }

    try {
      const response = await this.apiClient.post('/orders.json', {
        order: {
          email: orderData.email || 'customer@example.com',
          line_items: orderData.items.map(item => ({
            variant_id: item.variantId,
            quantity: item.quantity,
            price: item.price
          })),
          shipping_address: orderData.shippingAddress,
          financial_status: 'pending',
          fulfillment_status: null
        }
      });

      logger.info('Successfully created order', { orderId: response.data.order.id });
      return response.data;
    } catch (error) {
      logger.error('Failed to create order:', error);
      throw error;
    }
  }
}

module.exports = new ShopifyService(); 