const Joi = require('joi');
const logger = require('../utils/logger');

const inventorySyncSchema = Joi.object({
  VariantId: Joi.string().required().description('Shopify variant ID'),
  ProductId: Joi.string().required().description('Shopify product ID'),
  AvailableForPreOrder: Joi.boolean().required().description('Whether product is available for pre-order'),
  MinDaysToShipPreOrder: Joi.number().integer().min(0).when('AvailableForPreOrder', {
    is: true,
    then: Joi.required(),
    otherwise: Joi.optional()
  }).description('Minimum days to ship pre-order'),
  MaxDaysToShipPreOrder: Joi.number().integer().min(0).when('AvailableForPreOrder', {
    is: true,
    then: Joi.number().integer().required().min(Joi.ref('MinDaysToShipPreOrder')),
    otherwise: Joi.optional()
  }).description('Maximum days to ship pre-order'),
  TotalOnHandQuantity: Joi.number().integer().min(0).required().description('Total quantity on hand')
});

const orderConfirmationSchema = Joi.object({
  orderId: Joi.string().required().description('Unique order identifier'),
  customerId: Joi.string().required().description('Customer identifier'),
  items: Joi.array().items(
    Joi.object({
      productId: Joi.string().required(),
      variantId: Joi.string().required(),
      quantity: Joi.number().integer().min(1).required(),
      price: Joi.number().min(0).required()
    })
  ).min(1).required().description('Array of order items'),
  totalAmount: Joi.number().min(0).required().description('Total order amount'),
  currency: Joi.string().length(3).uppercase().default('USD').description('Currency code'),
  shippingAddress: Joi.object({
    name: Joi.string().required(),
    address1: Joi.string().required(),
    address2: Joi.string().optional(),
    city: Joi.string().required(),
    province: Joi.string().required(),
    country: Joi.string().length(2).uppercase().required(),
    zip: Joi.string().required(),
    phone: Joi.string().optional()
  }).optional().description('Shipping address information'),
  orderDate: Joi.date().iso().default(() => new Date()).description('Order date'),
  notes: Joi.string().max(500).optional().description('Order notes')
});

const productIdSchema = Joi.object({
  productId: Joi.string().required().description('Shopify product ID')
});

const validateRequest = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
      allowUnknown: false
    });

    if (error) {
      logger.warn('Validation failed:', {
        path: req.path,
        method: req.method,
        errors: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message,
          value: detail.context?.value
        }))
      });

      return res.status(400).json({
        success: false,
        message: 'Validation error',
        details: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message.replace(/"/g, "'"),
          value: detail.context?.value
        }))
      });
    }

    req[property] = value;
    logger.debug('Validation passed:', { path: req.path, method: req.method });
    next();
  };
};

module.exports = {
  validateInventorySync: validateRequest(inventorySyncSchema, 'body'),
  validateOrderConfirmation: validateRequest(orderConfirmationSchema, 'body'),
  validateProductId: validateRequest(productIdSchema, 'params'),
  
  schemas: {
    inventorySync: inventorySyncSchema,
    orderConfirmation: orderConfirmationSchema,
    productId: productIdSchema
  }
}; 