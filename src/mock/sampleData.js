// Sample inventory sync payload (Task 1)
const sampleInventorySync = {
  "VariantId": "123456789",
  "ProductId": "11223344",
  "AvailableForPreOrder": true,
  "MinDaysToShipPreOrder": 10,
  "MaxDaysToShipPreOrder": 20,
  "TotalOnHandQuantity": 25
};

// Sample inventory sync payload with no pre-order
const sampleInventorySyncNoPreOrder = {
  "VariantId": "987654321",
  "ProductId": "44332211",
  "AvailableForPreOrder": false,
  "TotalOnHandQuantity": 100
};

// Sample order confirmation payload (Task 2)
const sampleOrderConfirmation = {
  "orderId": "ORDER-2024-001",
  "customerId": "CUST-123",
  "items": [
    {
      "productId": "11223344",
      "variantId": "123456789",
      "quantity": 2,
      "price": 29.99
    },
    {
      "productId": "44332211", 
      "variantId": "987654321",
      "quantity": 1,
      "price": 49.99
    }
  ],
  "totalAmount": 109.97,
  "currency": "USD",
  "shippingAddress": {
    "name": "John Doe",
    "address1": "123 Main St",
    "address2": "Apt 4B",
    "city": "Toronto",
    "province": "ON",
    "country": "CA",
    "zip": "M5V 1A1",
    "phone": "+1-416-555-0123"
  },
  "orderDate": "2024-01-15T10:30:00Z",
  "notes": "Please handle with care - fragile items"
};

// Sample order confirmation with minimal data
const sampleOrderConfirmationMinimal = {
  "orderId": "ORDER-2024-002",
  "customerId": "CUST-456",
  "items": [
    {
      "productId": "11223344",
      "variantId": "123456789",
      "quantity": 1,
      "price": 29.99
    }
  ],
  "totalAmount": 29.99,
  "currency": "CAD"
};

// cURL commands for testing
const curlCommands = {
  inventorySync: `
curl -X POST http://localhost:3000/api/inventory/sync \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify(sampleInventorySync, null, 2)}'
  `,
  
  orderConfirmation: `
curl -X POST http://localhost:3000/api/orders/confirm \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify(sampleOrderConfirmation, null, 2)}'
  `,
  
  productDetails: `
curl http://localhost:3000/api/products/11223344/details
  `,
  
  healthCheck: `
curl http://localhost:3000/health
  `
};

// Validation test cases
const validationTestCases = {
  inventorySync: {
    valid: [
      sampleInventorySync,
      sampleInventorySyncNoPreOrder,
      {
        "VariantId": "999888777",
        "ProductId": "77788899",
        "AvailableForPreOrder": true,
        "MinDaysToShipPreOrder": 5,
        "MaxDaysToShipPreOrder": 15,
        "TotalOnHandQuantity": 0
      }
    ],
    invalid: [
      {
        // Missing required fields
        "VariantId": "123456789",
        "ProductId": "11223344"
      },
      {
        // Invalid data types
        "VariantId": 123456789,
        "ProductId": "11223344",
        "AvailableForPreOrder": "true",
        "TotalOnHandQuantity": "25"
      },
      {
        // Negative quantity
        "VariantId": "123456789",
        "ProductId": "11223344", 
        "AvailableForPreOrder": false,
        "TotalOnHandQuantity": -5
      },
      {
        // MaxDays less than MinDays
        "VariantId": "123456789",
        "ProductId": "11223344",
        "AvailableForPreOrder": true,
        "MinDaysToShipPreOrder": 20,
        "MaxDaysToShipPreOrder": 10,
        "TotalOnHandQuantity": 25
      }
    ]
  },
  
  orderConfirmation: {
    valid: [
      sampleOrderConfirmation,
      sampleOrderConfirmationMinimal
    ],
    invalid: [
      {
        // Missing required fields
        "orderId": "ORDER-2024-003"
      },
      {
        // Empty items array
        "orderId": "ORDER-2024-003",
        "customerId": "CUST-789",
        "items": [],
        "totalAmount": 0,
        "currency": "USD"
      },
      {
        // Invalid item data
        "orderId": "ORDER-2024-003",
        "customerId": "CUST-789",
        "items": [
          {
            "productId": "11223344",
            "variantId": "123456789",
            "quantity": 0,
            "price": -10
          }
        ],
        "totalAmount": -10,
        "currency": "USD"
      }
    ]
  }
};

module.exports = {
  sampleInventorySync,
  sampleInventorySyncNoPreOrder,
  sampleOrderConfirmation,
  sampleOrderConfirmationMinimal,
  curlCommands,
  validationTestCases
}; 