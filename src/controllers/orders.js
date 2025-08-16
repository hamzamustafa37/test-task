const mockBackend = require('../services/mockBackend');
const logger = require('../utils/logger');

const confirmOrder = async (req, res) => {
  try {
    const orderData = req.body;
    
    logger.info('Processing order confirmation', {
      orderId: orderData.orderId,
      customerId: orderData.customerId,
      totalAmount: orderData.totalAmount,
      itemCount: orderData.items.length,
      currency: orderData.currency
    });

    const calculatedTotal = orderData.items.reduce((sum, item) => {
      return sum + (item.quantity * item.price);
    }, 0);

    const totalDifference = Math.abs(calculatedTotal - orderData.totalAmount);
    if (totalDifference > 0.01) {
      logger.warn('Order total mismatch detected', {
        orderId: orderData.orderId,
        providedTotal: orderData.totalAmount,
        calculatedTotal: calculatedTotal,
        difference: totalDifference
      });
    }

    const orderRecord = {
      orderId: orderData.orderId,
      customerId: orderData.customerId,
      orderDate: orderData.orderDate || new Date().toISOString(),
      status: 'confirmed',
      items: orderData.items.map(item => ({
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
        unitPrice: item.price,
        totalPrice: item.quantity * item.price
      })),
      totals: {
        itemTotal: calculatedTotal,
        reportedTotal: orderData.totalAmount,
        currency: orderData.currency || 'USD'
      },
      shippingAddress: orderData.shippingAddress,
      notes: orderData.notes,
      metadata: {
        source: 'shopify_sync',
        processedAt: new Date().toISOString(),
        apiVersion: '1.0.0'
      }
    };

    const backendResult = await mockBackend.logOrder(orderRecord);

    const orderSummary = {
      orderId: orderData.orderId,
      customerId: orderData.customerId,
      status: 'confirmed',
      totalAmount: orderData.totalAmount,
      currency: orderData.currency || 'USD',
      itemCount: orderData.items.length,
      confirmedAt: new Date().toISOString(),
      backendReference: backendResult.referenceId
    };

    logger.info('Order confirmation completed successfully', {
      orderId: orderData.orderId,
      backendReference: backendResult.referenceId,
      processingTime: backendResult.processingTime
    });

    res.json({
      success: true,
      message: 'Order confirmed successfully',
      data: orderSummary,
      backend: {
        logged: true,
        referenceId: backendResult.referenceId,
        timestamp: backendResult.timestamp
      }
    });

  } catch (error) {
    logger.error('Order confirmation failed:', {
      error: error.message,
      stack: error.stack,
      request: req.body
    });

    res.status(500).json({
      success: false,
      message: 'Failed to confirm order',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

const getOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    
    logger.info('Retrieving order status', { orderId });

    const orderStatus = await mockBackend.getOrderStatus(orderId);

    if (!orderStatus) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
        orderId: orderId
      });
    }

    res.json({
      success: true,
      data: orderStatus
    });

  } catch (error) {
    logger.error('Failed to retrieve order status:', {
      error: error.message,
      orderId: req.params.orderId
    });

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve order status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

module.exports = {
  confirmOrder,
  getOrderStatus
}; 