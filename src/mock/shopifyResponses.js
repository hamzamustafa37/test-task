const generateId = () => Math.floor(Math.random() * 1000000000).toString();

const mockResponses = {
  updateInventoryResponse: (variantId, quantity) => ({
    inventory_level: {
      inventory_item_id: generateId(),
      location_id: generateId(),
      available: quantity,
      updated_at: new Date().toISOString()
    }
  }),

  updateMetafieldsResponse: (productId, metafields) => 
    metafields.map(metafield => ({
      metafield: {
        id: generateId(),
        namespace: metafield.namespace,
        key: metafield.key,
        value: metafield.value,
        type: metafield.type || 'single_line_text_field',
        owner_id: productId,
        owner_resource: 'product',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    })),

  getProductDetailsResponse: (productId) => ({
    productId: productId,
    title: 'Sample Product',
    handle: 'sample-product',
    vendor: 'Test Vendor',
    productType: 'Sample Type',
    variants: [
      {
        id: '123456789',
        title: 'Default Title',
        price: '29.99',
        sku: 'SAMPLE-001',
        inventory_quantity: 25,
        weight: 1.5,
        weight_unit: 'kg'
      }
    ],
    metafields: {
      'preorder.available': { value: 'true', type: 'boolean', id: generateId() },
      'preorder.min_days': { value: '10', type: 'number_integer', id: generateId() },
      'preorder.max_days': { value: '20', type: 'number_integer', id: generateId() },
      'shipping.class': { value: 'standard', type: 'single_line_text_field', id: generateId() },
      'shipping.dimensions': { value: '10x8x2', type: 'single_line_text_field', id: generateId() },
      'inventory.last_sync': { value: new Date().toISOString(), type: 'date_time', id: generateId() }
    },
    shippingInfo: {
      weight: 1.5,
      weight_unit: 'kg',
      requires_shipping: true,
      dimensions: '10x8x2',
      shippingClass: 'standard'
    }
  }),

  createOrderResponse: (orderData) => ({
    order: {
      id: generateId(),
      email: 'customer@example.com',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      number: Math.floor(Math.random() * 10000),
      note: orderData.notes || null,
      token: generateId(),
      gateway: 'manual',
      test: true,
      total_price: orderData.totalAmount.toString(),
      subtotal_price: orderData.totalAmount.toString(),
      total_weight: 0,
      total_tax: '0.00',
      taxes_included: false,
      currency: orderData.currency || 'USD',
      financial_status: 'pending',
      confirmed: true,
      total_discounts: '0.00',
      buyer_accepts_marketing: false,
      name: `#${Math.floor(Math.random() * 10000)}`,
      referring_site: null,
      landing_site: null,
      cancelled_at: null,
      cancel_reason: null,
      user_id: null,
      location_id: null,
      source_identifier: null,
      source_url: null,
      processed_at: new Date().toISOString(),
      device_id: null,
      phone: null,
      customer_locale: 'en',
      app_id: null,
      browser_ip: '192.168.1.1',
      landing_site_ref: null,
      order_number: Math.floor(Math.random() * 10000),
      processing_method: 'direct',
      checkout_id: null,
      source_name: 'web',
      fulfillment_status: null,
      tags: '',
      contact_email: 'customer@example.com',
      order_status_url: `https://test-store.myshopify.com/orders/${generateId()}`,
      presentment_currency: orderData.currency || 'USD',
      total_line_items_price: orderData.totalAmount.toString(),
      total_outstanding: orderData.totalAmount.toString(),
      total_price_usd: orderData.totalAmount.toString(),
      checkout_token: null,
      reference: null,
      line_items: orderData.items.map(item => ({
        id: generateId(),
        variant_id: item.variantId,
        title: `Product ${item.productId}`,
        quantity: item.quantity,
        price: item.price.toString(),
        sku: `SKU-${item.productId}`,
        variant_title: null,
        vendor: 'Test Vendor',
        product_id: item.productId,
        requires_shipping: true,
        taxable: true,
        gift_card: false,
        name: `Product ${item.productId}`,
        variant_inventory_management: 'shopify',
        properties: [],
        product_exists: true,
        fulfillable_quantity: item.quantity,
        grams: 500,
        total_discount: '0.00',
        fulfillment_status: null,
        price_set: {
          shop_money: {
            amount: item.price.toString(),
            currency_code: orderData.currency || 'USD'
          },
          presentment_money: {
            amount: item.price.toString(),
            currency_code: orderData.currency || 'USD'
          }
        },
        total_discount_set: {
          shop_money: { amount: '0.00', currency_code: orderData.currency || 'USD' },
          presentment_money: { amount: '0.00', currency_code: orderData.currency || 'USD' }
        }
      })),
      shipping_address: orderData.shippingAddress ? {
        first_name: orderData.shippingAddress.name?.split(' ')[0] || '',
        last_name: orderData.shippingAddress.name?.split(' ').slice(1).join(' ') || '',
        address1: orderData.shippingAddress.address1,
        address2: orderData.shippingAddress.address2 || null,
        phone: orderData.shippingAddress.phone || null,
        city: orderData.shippingAddress.city,
        zip: orderData.shippingAddress.zip,
        province: orderData.shippingAddress.province,
        country: orderData.shippingAddress.country,
        name: orderData.shippingAddress.name,
        country_code: orderData.shippingAddress.country,
        province_code: orderData.shippingAddress.province
      } : null,
      billing_address: orderData.shippingAddress ? {
        first_name: orderData.shippingAddress.name?.split(' ')[0] || '',
        last_name: orderData.shippingAddress.name?.split(' ').slice(1).join(' ') || '',
        address1: orderData.shippingAddress.address1,
        address2: orderData.shippingAddress.address2 || null,
        phone: orderData.shippingAddress.phone || null,
        city: orderData.shippingAddress.city,
        zip: orderData.shippingAddress.zip,
        province: orderData.shippingAddress.province,
        country: orderData.shippingAddress.country,
        name: orderData.shippingAddress.name,
        country_code: orderData.shippingAddress.country,
        province_code: orderData.shippingAddress.province
      } : null,
      fulfillments: [],
      client_details: {
        browser_ip: '192.168.1.1',
        accept_language: 'en',
        user_agent: 'Shopify Sync Test API/1.0.0',
        session_hash: null,
        browser_width: null,
        browser_height: null
      },
      payment_gateway_names: ['manual'],
      processing_method: 'direct',
      checkout_id: null,
      source_name: 'web',
      order_status_url: `https://test-store.myshopify.com/orders/${generateId()}`,
      customer: {
        id: generateId(),
        email: 'customer@example.com',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        first_name: orderData.shippingAddress?.name?.split(' ')[0] || 'John',
        last_name: orderData.shippingAddress?.name?.split(' ').slice(1).join(' ') || 'Doe',
        orders_count: 1,
        state: 'enabled',
        total_spent: orderData.totalAmount.toString(),
        last_order_id: null,
        note: null,
        verified_email: true,
        multipass_identifier: null,
        tax_exempt: false,
        phone: orderData.shippingAddress?.phone || null,
        tags: '',
        currency: orderData.currency || 'USD',
        addresses: [],
        accepts_marketing: false,
        accepts_marketing_updated_at: new Date().toISOString(),
        marketing_opt_in_level: null,
        tax_exemptions: [],
        email_marketing_consent: null,
        sms_marketing_consent: null,
        admin_graphql_api_id: `gid://shopify/Customer/${generateId()}`
      }
    }
  })
};

module.exports = mockResponses; 