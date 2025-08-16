const shopifyService = require('../services/shopifyService');
const logger = require('../utils/logger');

const getProductDetails = async (req, res) => {
  try {
    const { productId } = req.params;
    
    logger.info('Retrieving product details', { productId });

    const productData = await shopifyService.getProductDetails(productId);

    const response = {
      productId: productData.productId,
      title: productData.title,
      handle: productData.handle,
      vendor: productData.vendor,
      productType: productData.productType,
      variants: productData.variants.map(variant => ({
        id: variant.id,
        title: variant.title,
        price: parseFloat(variant.price),
        sku: variant.sku,
        inventory: {
          quantity: variant.inventory_quantity,
          available: variant.inventory_quantity > 0
        },
        physical: {
          weight: variant.weight,
          weightUnit: variant.weight_unit
        }
      })),
      metafields: {
        preorder_info: {
          available: productData.metafields['preorder.available']?.value === 'true',
          min_days: productData.metafields['preorder.min_days'] 
            ? parseInt(productData.metafields['preorder.min_days'].value) 
            : null,
          max_days: productData.metafields['preorder.max_days'] 
            ? parseInt(productData.metafields['preorder.max_days'].value) 
            : null
        },
        shipping_info: {
          class: productData.metafields['shipping.class']?.value || 'standard',
          dimensions: productData.metafields['shipping.dimensions']?.value || null
        },
        inventory_info: {
          last_sync: productData.metafields['inventory.last_sync']?.value || null
        }
      },
      shippingInfo: {
        weight: productData.shippingInfo.weight,
        weightUnit: productData.shippingInfo.weight_unit,
        requiresShipping: productData.shippingInfo.requires_shipping,
        dimensions: productData.shippingInfo.dimensions,
        shippingClass: productData.shippingInfo.shippingClass
      },
      availability: {
        inStock: productData.variants.some(v => v.inventory_quantity > 0),
        totalInventory: productData.variants.reduce((sum, v) => sum + (v.inventory_quantity || 0), 0),
        preOrderAvailable: productData.metafields['preorder.available']?.value === 'true'
      }
    };

    logger.info('Product details retrieved successfully', {
      productId,
      title: productData.title,
      variantCount: productData.variants.length,
      metafieldCount: Object.keys(productData.metafields).length
    });

    res.json({
      success: true,
      data: response
    });

  } catch (error) {
    logger.error('Failed to retrieve product details:', {
      error: error.message,
      stack: error.stack,
      productId: req.params.productId
    });

    if (error.response?.status === 404) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
        productId: req.params.productId
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve product details',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

const getProductVariants = async (req, res) => {
  try {
    const { productId } = req.params;
    
    logger.info('Retrieving product variants', { productId });

    const productData = await shopifyService.getProductDetails(productId);

    const variants = productData.variants.map(variant => ({
      id: variant.id,
      title: variant.title,
      price: parseFloat(variant.price),
      sku: variant.sku,
      inventory: {
        quantity: variant.inventory_quantity,
        available: variant.inventory_quantity > 0,
        status: variant.inventory_quantity > 0 ? 'in_stock' : 'out_of_stock'
      },
      physical: {
        weight: variant.weight,
        weightUnit: variant.weight_unit
      }
    }));

    res.json({
      success: true,
      data: {
        productId: productData.productId,
        variants: variants,
        totalVariants: variants.length,
        inStockVariants: variants.filter(v => v.inventory.available).length
      }
    });

  } catch (error) {
    logger.error('Failed to retrieve product variants:', {
      error: error.message,
      productId: req.params.productId
    });

    if (error.response?.status === 404) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
        productId: req.params.productId
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve product variants',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

module.exports = {
  getProductDetails,
  getProductVariants
}; 