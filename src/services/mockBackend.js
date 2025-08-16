const logger = require('../utils/logger');

class MockBackend {
  constructor() {
    this.orders = new Map();
    this.customers = new Map();
    this.systemMetrics = {
      totalOrders: 0,
      totalRevenue: 0,
      lastOrderTime: null
    };
  }

  async logOrder(orderRecord) {
    const startTime = Date.now();
    
    try {
      const referenceId = `BK_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const enhancedOrder = {
        ...orderRecord,
        backendId: referenceId,
        receivedAt: new Date().toISOString(),
        status: 'logged',
        version: '1.0'
      };

      this.orders.set(orderRecord.orderId, enhancedOrder);

      await this.updateCustomerRecord(orderRecord.customerId, orderRecord);

      this.systemMetrics.totalOrders += 1;
      this.systemMetrics.totalRevenue += orderRecord.totals.reportedTotal;
      this.systemMetrics.lastOrderTime = new Date().toISOString();

      const processingTime = Date.now() - startTime;

      logger.info('Order logged to backend successfully', {
        orderId: orderRecord.orderId,
        referenceId: referenceId,
        processingTime: `${processingTime}ms`
      });

      await new Promise(resolve => setTimeout(resolve, 50));

      return {
        success: true,
        referenceId: referenceId,
        timestamp: new Date().toISOString(),
        processingTime: `${processingTime}ms`,
        orderId: orderRecord.orderId
      };

    } catch (error) {
      logger.error('Failed to log order to backend:', {
        error: error.message,
        orderId: orderRecord.orderId
      });
      throw error;
    }
  }

  async getOrderStatus(orderId) {
    try {
      const order = this.orders.get(orderId);
      
      if (!order) {
        logger.warn('Order not found in backend', { orderId });
        return null;
      }

      return {
        orderId: order.orderId,
        backendId: order.backendId,
        status: order.status,
        receivedAt: order.receivedAt,
        totalAmount: order.totals.reportedTotal,
        currency: order.totals.currency,
        itemCount: order.items.length,
        customerId: order.customerId,
        lastUpdated: order.receivedAt
      };

    } catch (error) {
      logger.error('Failed to retrieve order status:', {
        error: error.message,
        orderId
      });
      throw error;
    }
  }

  async updateCustomerRecord(customerId, orderRecord) {
    try {
      let customer = this.customers.get(customerId);
      
      if (!customer) {
        customer = {
          customerId: customerId,
          totalOrders: 0,
          totalSpent: 0,
          firstOrderDate: orderRecord.orderDate,
          lastOrderDate: orderRecord.orderDate,
          orders: []
        };
      }

      customer.totalOrders += 1;
      customer.totalSpent += orderRecord.totals.reportedTotal;
      customer.lastOrderDate = orderRecord.orderDate;
      customer.orders.push({
        orderId: orderRecord.orderId,
        orderDate: orderRecord.orderDate,
        amount: orderRecord.totals.reportedTotal
      });

      if (customer.orders.length > 10) {
        customer.orders = customer.orders.slice(-10);
      }

      this.customers.set(customerId, customer);

      logger.debug('Customer record updated', {
        customerId,
        totalOrders: customer.totalOrders,
        totalSpent: customer.totalSpent
      });

    } catch (error) {
      logger.error('Failed to update customer record:', {
        error: error.message,
        customerId
      });
    }
  }

  async getCustomerInfo(customerId) {
    try {
      const customer = this.customers.get(customerId);
      return customer || null;
    } catch (error) {
      logger.error('Failed to retrieve customer info:', {
        error: error.message,
        customerId
      });
      throw error;
    }
  }

  async getSystemMetrics() {
    try {
      return {
        ...this.systemMetrics,
        totalCustomers: this.customers.size,
        totalOrdersStored: this.orders.size,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error('Failed to retrieve system metrics:', error);
      throw error;
    }
  }

  async exportOrders(startDate, endDate) {
    try {
      const orders = Array.from(this.orders.values());
      
      const filteredOrders = orders.filter(order => {
        const orderDate = new Date(order.orderDate);
        const start = new Date(startDate);
        const end = new Date(endDate);
        return orderDate >= start && orderDate <= end;
      });

      logger.info('Orders exported', {
        totalOrders: orders.length,
        filteredOrders: filteredOrders.length,
        dateRange: { startDate, endDate }
      });

      return {
        orders: filteredOrders,
        summary: {
          totalOrders: filteredOrders.length,
          totalRevenue: filteredOrders.reduce((sum, order) => sum + order.totals.reportedTotal, 0),
          dateRange: { startDate, endDate },
          exportedAt: new Date().toISOString()
        }
      };

    } catch (error) {
      logger.error('Failed to export orders:', error);
      throw error;
    }
  }
}

module.exports = new MockBackend(); 