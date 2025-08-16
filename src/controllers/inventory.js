const shopifyService = require('../services/shopifyService');
const logger = require('../utils/logger');

const syncInventory = async (req, res) => {
  try {
    const {
      VariantId,
      ProductId,
      AvailableForPreOrder,
      MinDaysToShipPreOrder,
      MaxDaysToShipPreOrder,
      TotalOnHandQuantity
    } = req.body;

    logger.info('Starting inventory sync', {
      variantId: VariantId,
      productId: ProductId,
      quantity: TotalOnHandQuantity,
      preOrder: AvailableForPreOrder
    });

    const inventoryResult = await shopifyService.updateVariantInventory(
      VariantId,
      TotalOnHandQuantity
    );

    const metafields = [
      {
        namespace: 'preorder',
        key: 'available',
        value: AvailableForPreOrder.toString(),
        type: 'boolean'
      }
    ];

    if (AvailableForPreOrder && MinDaysToShipPreOrder !== undefined && MaxDaysToShipPreOrder !== undefined) {
      metafields.push(
        {
          namespace: 'preorder',
          key: 'min_days',
          value: MinDaysToShipPreOrder.toString(),
          type: 'number_integer'
        },
        {
          namespace: 'preorder',
          key: 'max_days',
          value: MaxDaysToShipPreOrder.toString(),
          type: 'number_integer'
        }
      );
    }

    metafields.push({
      namespace: 'inventory',
      key: 'last_sync',
      value: new Date().toISOString(),
      type: 'date_time'
    });

    const metafieldsResult = await shopifyService.updateProductMetafields(
      ProductId,
      metafields
    );

    logger.info('Inventory sync completed successfully', {
      variantId: VariantId,
      productId: ProductId,
      inventoryUpdated: !!inventoryResult,
      metafieldsUpdated: metafields.length
    });

    res.json({
      success: true,
      message: 'Inventory updated successfully',
      data: {
        variantId: VariantId,
        productId: ProductId,
        inventoryUpdated: true,
        metafieldsUpdated: true,
        details: {
          quantitySet: TotalOnHandQuantity,
          preOrderEnabled: AvailableForPreOrder,
          ...(AvailableForPreOrder && {
            minDaysToShip: MinDaysToShipPreOrder,
            maxDaysToShip: MaxDaysToShipPreOrder
          }),
          lastSyncTime: new Date().toISOString()
        }
      }
    });

  } catch (error) {
    logger.error('Inventory sync failed:', {
      error: error.message,
      stack: error.stack,
      request: req.body
    });

    res.status(500).json({
      success: false,
      message: 'Failed to sync inventory',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

module.exports = {
  syncInventory
}; 