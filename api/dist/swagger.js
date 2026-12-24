"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.swaggerDocument = void 0;
exports.swaggerDocument = {
    openapi: '3.0.3',
    info: {
        title: 'Coza Store API',
        version: '1.0.0',
        description: 'REST API backend powering the Coza Store Angular application. Protected customer and admin endpoints require a JWT access token: call POST /api/auth/login, POST /api/auth/register, or POST /api/auth/admin/login, then click Authorize and paste the returned token.',
    },
    servers: [
        {
            url: 'http://localhost:3000',
            description: 'Local Development Server',
        },
    ],
    tags: [
        { name: 'Authentication', description: 'Customer & administrator registration, login, and JWT access tokens' },
        { name: 'Health', description: 'API health check' },
        { name: 'Products', description: 'Catalog, add/edit/delete products, filtering, sorting, and reviews' },
        { name: 'Cart', description: 'Add, update, view, remove products from shopping cart' },
        { name: 'Wishlist', description: 'Add, view, remove products from wishlist' },
        { name: 'Orders', description: 'Checkout orders and coupon validation' },
        { name: 'Blog', description: 'Blog articles and reader comments' },
        { name: 'Engagement', description: 'Contact form and newsletter subscriptions' },
    ],
    components: {
        securitySchemes: {
            BearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                description: 'Paste the access token returned by POST /api/auth/login, POST /api/auth/register, or POST /api/auth/admin/login.',
            },
        },
        parameters: {
            SessionHeader: {
                name: 'X-Coza-Session',
                in: 'header',
                required: false,
                description: 'Leave empty to share the default cart and wishlist directly with the website ("anonymous"). Provide a custom ID (20-80 alphanumeric/hyphen chars) only if you want an isolated session.',
                schema: {
                    type: 'string',
                },
            },
        },
    },
    paths: {
        '/api/auth/register': {
            post: {
                tags: ['Authentication'],
                summary: 'Register a new customer account',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['fullName', 'email', 'password'],
                                properties: {
                                    fullName: { type: 'string', example: 'Dara Sok' },
                                    email: { type: 'string', format: 'email', example: 'dara@example.com' },
                                    password: { type: 'string', format: 'password', minLength: 6, example: 'Secret@123' },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '201': { description: 'Customer account created with JWT token and user profile' },
                    '400': { description: 'Validation error' },
                    '409': { description: 'An account with this email already exists' },
                },
            },
        },
        '/api/auth/login': {
            post: {
                tags: ['Authentication'],
                summary: 'Sign in with a customer or admin account and get an access token',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['email', 'password'],
                                properties: {
                                    email: { type: 'string', format: 'email', example: 'customer@cozastore.com' },
                                    password: { type: 'string', format: 'password', example: 'Customer@123' },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '200': { description: 'JWT token and user profile returned' },
                    '400': { description: 'Email and password are required' },
                    '401': { description: 'Invalid email or password' },
                },
            },
        },
        '/api/auth/admin/login': {
            post: {
                tags: ['Authentication'],
                summary: 'Sign in as a store administrator and get an access token',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['email', 'password'],
                                properties: {
                                    email: { type: 'string', format: 'email', example: 'admin@cozastore.com' },
                                    password: { type: 'string', format: 'password', example: 'Admin@123' },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '200': { description: 'Administrator token and user profile returned' },
                    '400': { description: 'Email and password are required' },
                    '401': { description: 'Invalid administrator credentials' },
                    '403': { description: 'The account is not an administrator' },
                },
            },
        },
        '/api/auth/me': {
            get: {
                tags: ['Authentication'],
                summary: 'Get the currently signed-in user profile',
                security: [{ BearerAuth: [] }],
                responses: {
                    '200': { description: 'Current user profile returned' },
                    '401': { description: 'Authentication required or token expired' },
                },
            },
        },
        '/api/health': {
            get: {
                tags: ['Health'],
                summary: 'Check API server health',
                responses: {
                    '200': {
                        description: 'Server is healthy',
                    },
                },
            },
        },
        '/api/categories': {
            get: {
                tags: ['Products'],
                summary: 'List all product categories',
                responses: {
                    '200': { description: 'Array of category names' },
                },
            },
        },
        '/api/products': {
            get: {
                tags: ['Products'],
                summary: 'List products with optional filtering and sorting',
                parameters: [
                    { name: 'category', in: 'query', schema: { type: 'string', enum: ['all', 'women', 'men', 'bag', 'shoes', 'watches'] } },
                    { name: 'search', in: 'query', schema: { type: 'string' } },
                    { name: 'color', in: 'query', schema: { type: 'string' } },
                    { name: 'tag', in: 'query', schema: { type: 'string' } },
                    { name: 'priceRange', in: 'query', schema: { type: 'string', enum: ['all', '0-50', '50-100', '100-150', '150-200', '200+'] } },
                    { name: 'sort', in: 'query', schema: { type: 'string', enum: ['default', 'popularity', 'rating', 'newness', 'price-asc', 'price-desc'] } },
                ],
                responses: {
                    '200': { description: 'List of matching products' },
                },
            },
            post: {
                tags: ['Products'],
                summary: 'Add a new product to the store',
                security: [{ BearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['name', 'price'],
                                properties: {
                                    name: { type: 'string', example: 'Minimalist Leather Tote Bag' },
                                    price: { type: 'number', example: 49.99 },
                                    category: { type: 'string', enum: ['women', 'men', 'bag', 'shoes', 'watches'], example: 'bag' },
                                    image: { type: 'string', example: 'images/product-02.jpg' },
                                    gallery: { type: 'array', items: { type: 'string' }, example: ['images/product-02.jpg'] },
                                    shortDescription: { type: 'string', example: 'Spacious everyday tote bag crafted in soft vegan leather.' },
                                    description: { type: 'string', example: 'Designed for work and weekend travel with interior pockets and reinforced straps.' },
                                    colors: { type: 'array', items: { type: 'string' }, example: ['Black', 'White', 'Grey'] },
                                    sizes: { type: 'array', items: { type: 'string' }, example: ['One Size'] },
                                    tags: { type: 'array', items: { type: 'string' }, example: ['Fashion', 'Lifestyle'] },
                                    sku: { type: 'string', example: 'CZ-BG-17' },
                                    weight: { type: 'string', example: '0.45 kg' },
                                    dimensions: { type: 'string', example: '38 x 30 x 12 cm' },
                                    materials: { type: 'string', example: 'Vegan Leather' },
                                    rating: { type: 'number', minimum: 1, maximum: 5, example: 4.7 },
                                    popularity: { type: 'integer', example: 88 },
                                    isNew: { type: 'boolean', example: true },
                                    isBestSeller: { type: 'boolean', example: false },
                                    isFeatured: { type: 'boolean', example: true },
                                    isSale: { type: 'boolean', example: false },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '201': { description: 'Product created' },
                    '400': { description: 'Validation error' },
                    '401': { description: 'Authentication required or token expired' },
                    '403': { description: 'Administrator privileges required' },
                },
            },
        },
        '/api/products/{id}': {
            get: {
                tags: ['Products'],
                summary: 'Get a product by ID',
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'integer' } },
                ],
                responses: {
                    '200': { description: 'Product details' },
                    '404': { description: 'Product not found' },
                },
            },
            put: {
                tags: ['Products'],
                summary: 'Update an existing product',
                security: [{ BearerAuth: [] }],
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'integer' } },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    name: { type: 'string', example: 'Updated Product Name' },
                                    price: { type: 'number', example: 39.99 },
                                    category: { type: 'string', enum: ['women', 'men', 'bag', 'shoes', 'watches'] },
                                    image: { type: 'string' },
                                    gallery: { type: 'array', items: { type: 'string' } },
                                    shortDescription: { type: 'string' },
                                    description: { type: 'string' },
                                    colors: { type: 'array', items: { type: 'string' } },
                                    sizes: { type: 'array', items: { type: 'string' } },
                                    tags: { type: 'array', items: { type: 'string' } },
                                    sku: { type: 'string' },
                                    weight: { type: 'string' },
                                    dimensions: { type: 'string' },
                                    materials: { type: 'string' },
                                    rating: { type: 'number', minimum: 1, maximum: 5 },
                                    popularity: { type: 'integer' },
                                    isNew: { type: 'boolean' },
                                    isBestSeller: { type: 'boolean' },
                                    isFeatured: { type: 'boolean' },
                                    isSale: { type: 'boolean' },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '200': { description: 'Product updated' },
                    '400': { description: 'Validation error' },
                    '404': { description: 'Product not found' },
                    '401': { description: 'Authentication required or token expired' },
                    '403': { description: 'Administrator privileges required' },
                },
            },
            delete: {
                tags: ['Products'],
                summary: 'Delete a product by ID',
                security: [{ BearerAuth: [] }],
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'integer' } },
                ],
                responses: {
                    '200': { description: 'Product deleted' },
                    '404': { description: 'Product not found' },
                    '401': { description: 'Authentication required or token expired' },
                    '403': { description: 'Administrator privileges required' },
                },
            },
        },
        '/api/cart': {
            get: {
                tags: ['Cart'],
                summary: 'Get all items in the shopping cart',
                parameters: [{ $ref: '#/components/parameters/SessionHeader' }],
                responses: {
                    '200': { description: 'Cart items, itemCount, and subtotal' },
                },
            },
            post: {
                tags: ['Cart'],
                summary: 'Add a product to the shopping cart',
                parameters: [{ $ref: '#/components/parameters/SessionHeader' }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['productId'],
                                properties: {
                                    productId: { type: 'integer', example: 1 },
                                    qty: { type: 'integer', minimum: 1, maximum: 99, example: 2 },
                                    size: { type: 'string', example: 'Size M' },
                                    color: { type: 'string', example: 'White' },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '201': { description: 'Product added to cart' },
                    '400': { description: 'Invalid or missing productId' },
                    '404': { description: 'Product not found' },
                },
            },
            delete: {
                tags: ['Cart'],
                summary: 'Clear all items from the cart',
                parameters: [{ $ref: '#/components/parameters/SessionHeader' }],
                responses: {
                    '200': { description: 'Cart cleared' },
                },
            },
        },
        '/api/cart/{itemId}': {
            put: {
                tags: ['Cart'],
                summary: 'Update quantity of a cart item',
                parameters: [
                    { $ref: '#/components/parameters/SessionHeader' },
                    { name: 'itemId', in: 'path', required: true, schema: { type: 'string', example: '1-size-m-white' } },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['qty'],
                                properties: {
                                    qty: { type: 'integer', minimum: 1, maximum: 99, example: 3 },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '200': { description: 'Cart item updated' },
                    '404': { description: 'Cart item not found' },
                },
            },
            delete: {
                tags: ['Cart'],
                summary: 'Remove a product from the shopping cart',
                parameters: [
                    { $ref: '#/components/parameters/SessionHeader' },
                    { name: 'itemId', in: 'path', required: true, schema: { type: 'string', example: '1-size-m-white' } },
                ],
                responses: {
                    '200': { description: 'Item removed from cart' },
                    '404': { description: 'Cart item not found' },
                },
            },
        },
        '/api/wishlist': {
            get: {
                tags: ['Wishlist'],
                summary: 'Get all products in the wishlist',
                parameters: [{ $ref: '#/components/parameters/SessionHeader' }],
                responses: {
                    '200': { description: 'Wishlist count, productIds, and products' },
                },
            },
            post: {
                tags: ['Wishlist'],
                summary: 'Add a product to the wishlist',
                parameters: [{ $ref: '#/components/parameters/SessionHeader' }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['productId'],
                                properties: {
                                    productId: { type: 'integer', example: 4 },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '201': { description: 'Product added to wishlist' },
                    '200': { description: 'Product already in wishlist' },
                    '400': { description: 'Invalid or missing productId' },
                    '404': { description: 'Product not found' },
                },
            },
            delete: {
                tags: ['Wishlist'],
                summary: 'Clear the wishlist',
                parameters: [{ $ref: '#/components/parameters/SessionHeader' }],
                responses: {
                    '200': { description: 'Wishlist cleared' },
                },
            },
        },
        '/api/wishlist/{productId}': {
            delete: {
                tags: ['Wishlist'],
                summary: 'Remove a product from the wishlist',
                parameters: [
                    { $ref: '#/components/parameters/SessionHeader' },
                    { name: 'productId', in: 'path', required: true, schema: { type: 'integer', example: 4 } },
                ],
                responses: {
                    '200': { description: 'Product removed from wishlist' },
                    '404': { description: 'Product not found in wishlist' },
                },
            },
        },
        '/api/products/{id}/reviews': {
            get: {
                tags: ['Products'],
                summary: 'Get reviews for a product',
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'integer' } },
                ],
                responses: {
                    '200': { description: 'Array of product reviews' },
                    '404': { description: 'Product not found' },
                },
            },
            post: {
                tags: ['Products'],
                summary: 'Add a review for a product',
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'integer' } },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['author', 'email', 'rating', 'comment'],
                                properties: {
                                    author: { type: 'string', example: 'Sokha Lim' },
                                    email: { type: 'string', format: 'email', example: 'sokha@example.com' },
                                    rating: { type: 'integer', minimum: 1, maximum: 5, example: 5 },
                                    comment: { type: 'string', example: 'Great quality and fit!' },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '201': { description: 'Created review' },
                    '400': { description: 'Validation error' },
                    '404': { description: 'Product not found' },
                },
            },
        },
        '/api/coupons/validate': {
            post: {
                tags: ['Orders'],
                summary: 'Validate a discount coupon code (SAVE10, WELCOME15, COZA20)',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['code'],
                                properties: {
                                    code: { type: 'string', example: 'SAVE10' },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '200': { description: 'Coupon validation result' },
                },
            },
        },
        '/api/orders': {
            get: {
                tags: ['Orders'],
                summary: 'List all placed orders',
                security: [{ BearerAuth: [] }],
                responses: {
                    '200': { description: 'Array of orders' },
                    '401': { description: 'Authentication required or token expired' },
                    '403': { description: 'Administrator privileges required' },
                },
            },
            post: {
                tags: ['Orders'],
                summary: 'Place a new order',
                security: [{ BearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['fullName', 'email', 'phone', 'address', 'items'],
                                properties: {
                                    fullName: { type: 'string', example: 'Sokha Lim' },
                                    email: { type: 'string', example: 'sokha@example.com' },
                                    phone: { type: 'string', example: '(+855) 12423242' },
                                    address: { type: 'string', example: '2004 St, Phnom Penh' },
                                    city: { type: 'string', example: 'Phnom Penh' },
                                    country: { type: 'string', example: 'Cambodia' },
                                    paymentMethod: { type: 'string', enum: ['cod', 'card', 'bank'] },
                                    shippingMethod: { type: 'string', enum: ['standard', 'express'] },
                                    couponCode: { type: 'string', example: 'SAVE10' },
                                    notes: { type: 'string' },
                                    items: {
                                        type: 'array',
                                        items: {
                                            type: 'object',
                                            required: ['productId', 'qty'],
                                            properties: {
                                                productId: { type: 'integer', example: 1 },
                                                qty: { type: 'integer', example: 2 },
                                                size: { type: 'string', example: 'Size M' },
                                                color: { type: 'string', example: 'White' },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '201': { description: 'Order created with server-calculated totals' },
                    '400': { description: 'Validation error' },
                    '401': { description: 'Authentication required or token expired' },
                },
            },
        },
        '/api/orders/my': {
            get: {
                tags: ['Orders'],
                summary: 'List orders belonging to the signed-in customer',
                security: [{ BearerAuth: [] }],
                responses: {
                    '200': { description: 'Array of the current customer’s orders' },
                    '401': { description: 'Authentication required or token expired' },
                },
            },
        },
        '/api/orders/{orderNumber}': {
            get: {
                tags: ['Orders'],
                summary: 'Track an order by order number',
                security: [{ BearerAuth: [] }],
                parameters: [
                    { name: 'orderNumber', in: 'path', required: true, schema: { type: 'string' } },
                ],
                responses: {
                    '200': { description: 'Order details' },
                    '401': { description: 'Authentication required or token expired' },
                    '403': { description: 'You may only view your own orders' },
                    '404': { description: 'Order not found' },
                },
            },
        },
        '/api/orders/{orderNumber}/status': {
            put: {
                tags: ['Orders'],
                summary: 'Update an order status (administrator only)',
                security: [{ BearerAuth: [] }],
                parameters: [
                    { name: 'orderNumber', in: 'path', required: true, schema: { type: 'string', example: 'CZ-123456' } },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['status'],
                                properties: {
                                    status: { type: 'string', enum: ['Confirmed', 'Processing', 'Shipped', 'Delivered'] },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '200': { description: 'Order status updated' },
                    '400': { description: 'Invalid status' },
                    '401': { description: 'Authentication required or token expired' },
                    '403': { description: 'Administrator privileges required' },
                    '404': { description: 'Order not found' },
                },
            },
        },
        '/api/blog': {
            get: {
                tags: ['Blog'],
                summary: 'List blog posts with optional filters',
                parameters: [
                    { name: 'search', in: 'query', schema: { type: 'string' } },
                    { name: 'category', in: 'query', schema: { type: 'string' } },
                    { name: 'archive', in: 'query', schema: { type: 'string' } },
                    { name: 'tag', in: 'query', schema: { type: 'string' } },
                ],
                responses: {
                    '200': { description: 'Array of blog posts' },
                },
            },
        },
        '/api/blog/{id}': {
            get: {
                tags: ['Blog'],
                summary: 'Get a blog post by ID',
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'integer' } },
                ],
                responses: {
                    '200': { description: 'Blog post' },
                    '404': { description: 'Blog post not found' },
                },
            },
        },
        '/api/blog/{id}/comments': {
            get: {
                tags: ['Blog'],
                summary: 'Get comments for a blog post',
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'integer' } },
                ],
                responses: {
                    '200': { description: 'Array of comments' },
                    '404': { description: 'Blog post not found' },
                },
            },
            post: {
                tags: ['Blog'],
                summary: 'Post a comment on a blog article',
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'integer' } },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['author', 'email', 'content'],
                                properties: {
                                    author: { type: 'string', example: 'Dara' },
                                    email: { type: 'string', format: 'email', example: 'dara@example.com' },
                                    website: { type: 'string' },
                                    content: { type: 'string', example: 'Really helpful styling tips!' },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '201': { description: 'Created comment' },
                    '400': { description: 'Validation error' },
                    '404': { description: 'Blog post not found' },
                },
            },
        },
        '/api/contact': {
            get: {
                tags: ['Engagement'],
                summary: 'List submitted contact messages (administrator only)',
                security: [{ BearerAuth: [] }],
                responses: {
                    '200': { description: 'Array of contact messages' },
                    '401': { description: 'Authentication required or token expired' },
                    '403': { description: 'Administrator privileges required' },
                },
            },
            post: {
                tags: ['Engagement'],
                summary: 'Submit a contact message',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['email', 'message'],
                                properties: {
                                    email: { type: 'string', example: 'customer@example.com' },
                                    message: { type: 'string', example: 'Do you ship internationally?' },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '201': { description: 'Message received' },
                    '400': { description: 'Validation error' },
                },
            },
        },
        '/api/newsletter': {
            post: {
                tags: ['Engagement'],
                summary: 'Subscribe an email to the newsletter',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['email'],
                                properties: {
                                    email: { type: 'string', example: 'subscriber@example.com' },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '201': { description: 'Subscribed successfully' },
                    '400': { description: 'Invalid email' },
                },
            },
        },
    },
};
