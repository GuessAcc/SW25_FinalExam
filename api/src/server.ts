import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import {
  createToken,
  hashPassword,
  requireAdmin,
  requireAuth,
  toPublicUser,
  verifyPassword,
} from './auth';
import { loadDb, saveDb } from './store';
import { swaggerDocument } from './swagger';
import { BlogComment, CartItem, Order, OrderItem, Product, ProductReview, User } from './types';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

const COUPONS: Record<string, number> = {
  SAVE10: 0.1,
  WELCOME15: 0.15,
  COZA20: 0.2,
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_CATEGORIES: Product['category'][] = ['women', 'men', 'bag', 'shoes', 'watches'];

const swaggerSpec = {
  ...swaggerDocument,
  servers: [
    {
      url: `http://localhost:${PORT}`,
      description: 'Local Development Server',
    },
  ],
};

app.use(
  cors({
    origin: [
      'http://localhost:4200',
      'http://127.0.0.1:4200',
      `http://localhost:${PORT}`,
      `http://127.0.0.1:${PORT}`,
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Coza-Session'],
  })
);
app.use(express.json());
app.use((req: Request, _res: Response, next: NextFunction) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    req.body = {};
  }
  next();
});

// Swagger UI & raw OpenAPI JSON
app.get('/swagger.json', (_req: Request, res: Response) => {
  res.json(swaggerSpec);
});
app.use(
  '/swagger',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  })
);

app.get('/', (_req: Request, res: Response) => {
  res.redirect('/swagger');
});

// Health
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'Coza Store API',
    swagger: `http://localhost:${PORT}/swagger`,
    timestamp: new Date().toISOString(),
  });
});

// Authentication
app.post('/api/auth/register', (req: Request, res: Response) => {
  const db = loadDb();
  const fullName = String(req.body.fullName || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!fullName || fullName.length < 2) {
    res.status(400).json({ message: 'Full name must be at least 2 characters.' });
    return;
  }
  if (!emailRegex.test(email)) {
    res.status(400).json({ message: 'Please enter a valid email address.' });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ message: 'Password must be at least 6 characters.' });
    return;
  }

  const exists = db.users.some((u) => u.email.toLowerCase() === email);
  if (exists) {
    res.status(409).json({ message: 'An account with this email already exists.' });
    return;
  }

  const newUser: User = {
    id: `usr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    fullName,
    email,
    passwordHash: hashPassword(password),
    role: 'customer',
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  saveDb(db);

  const publicUser = toPublicUser(newUser);
  const token = createToken(publicUser);
  res.status(201).json({ token, user: publicUser });
});

app.post('/api/auth/login', (req: Request, res: Response) => {
  const db = loadDb();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!email || !password) {
    res.status(400).json({ message: 'Email and password are required.' });
    return;
  }

  const user = db.users.find((u) => u.email.toLowerCase() === email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ message: 'Invalid email or password.' });
    return;
  }

  const publicUser = toPublicUser(user);
  const token = createToken(publicUser);
  res.json({ token, user: publicUser });
});

app.post('/api/auth/admin/login', (req: Request, res: Response) => {
  const db = loadDb();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!email || !password) {
    res.status(400).json({ message: 'Email and password are required.' });
    return;
  }

  const user = db.users.find((u) => u.email.toLowerCase() === email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ message: 'Invalid administrator credentials.' });
    return;
  }

  if (user.role !== 'admin') {
    res.status(403).json({
      message: 'Access denied. This portal is restricted to administrator accounts.',
    });
    return;
  }

  const publicUser = toPublicUser(user);
  const token = createToken(publicUser);
  res.json({ token, user: publicUser });
});

app.get('/api/auth/me', requireAuth, (req: Request, res: Response) => {
  const db = loadDb();
  const user = db.users.find((u) => u.id === req.user?.id);
  if (!user) {
    res.status(401).json({ message: 'User account not found.' });
    return;
  }
  res.json({ user: toPublicUser(user) });
});

// Categories
app.get('/api/categories', (_req: Request, res: Response) => {
  const db = loadDb();
  const categories = Array.from(new Set(db.products.map((p) => p.category)));
  res.json(categories);
});

// Products
app.get('/api/products', (req: Request, res: Response) => {
  const db = loadDb();
  const category = String(req.query.category || 'all').toLowerCase();
  const search = String(req.query.search || '').trim().toLowerCase();
  const color = String(req.query.color || '').trim();
  const tag = String(req.query.tag || '').trim();
  const priceRange = String(req.query.priceRange || 'all');
  const sort = String(req.query.sort || 'default');

  let result = db.products.filter((product) => {
    if (category !== 'all' && product.category.toLowerCase() !== category) return false;
    if (color && !product.colors.some((c) => c.toLowerCase() === color.toLowerCase())) return false;
    if (tag && !product.tags.some((t) => t.toLowerCase() === tag.toLowerCase())) return false;

    if (priceRange !== 'all') {
      const p = product.price;
      if (priceRange === '0-50' && p > 50) return false;
      if (priceRange === '50-100' && (p < 50 || p > 100)) return false;
      if (priceRange === '100-150' && (p < 100 || p > 150)) return false;
      if (priceRange === '150-200' && (p < 150 || p > 200)) return false;
      if (priceRange === '200+' && p < 200) return false;
    }

    if (search) {
      const haystack = [
        product.name,
        product.category,
        product.description,
        ...product.tags,
        ...product.colors,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    return true;
  });

  switch (sort) {
    case 'popularity':
      result = [...result].sort((a, b) => b.popularity - a.popularity);
      break;
    case 'rating':
      result = [...result].sort((a, b) => b.rating - a.rating);
      break;
    case 'newness':
      result = [...result].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || b.id - a.id);
      break;
    case 'price-asc':
      result = [...result].sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      result = [...result].sort((a, b) => b.price - a.price);
      break;
  }

  res.json(result);
});

app.get('/api/products/:id', (req: Request, res: Response) => {
  const db = loadDb();
  const id = Number(req.params.id);
  const product = db.products.find((p) => p.id === id);
  if (!product) {
    res.status(404).json({ message: 'Product not found' });
    return;
  }
  res.json(product);
});

// Add new product
app.post('/api/products', requireAuth, requireAdmin, (req: Request, res: Response) => {
  const db = loadDb();
  const name = String(req.body.name || '').trim();
  const price = Number(req.body.price);
  const rawCategory = req.body.category !== undefined ? String(req.body.category).trim().toLowerCase() : 'women';

  if (!name || !Number.isFinite(price) || price <= 0) {
    res.status(400).json({ message: 'Valid name and price (> 0) are required' });
    return;
  }

  if (!ALLOWED_CATEGORIES.includes(rawCategory as Product['category'])) {
    res.status(400).json({ message: `Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}` });
    return;
  }
  const category = rawCategory as Product['category'];

  let rating = 4.5;
  if (req.body.rating !== undefined) {
    const parsedRating = Number(req.body.rating);
    if (!Number.isFinite(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      res.status(400).json({ message: 'Rating must be a number between 1 and 5.' });
      return;
    }
    rating = parsedRating;
  }

  const nextId =
    db.products.length > 0 ? Math.max(...db.products.map((p) => p.id)) + 1 : 1;
  const image = String(req.body.image || 'images/product-01.jpg').trim();
  const gallery =
    Array.isArray(req.body.gallery) && req.body.gallery.length > 0
      ? req.body.gallery.map((g: unknown) => String(g))
      : [image];
  const shortDescription = String(
    req.body.shortDescription || `Modern ${category} piece crafted for everyday comfort.`
  ).trim();
  const description = String(req.body.description || shortDescription).trim();

  const newProduct: Product = {
    id: nextId,
    name,
    price: Number(price.toFixed(2)),
    category,
    image,
    gallery,
    shortDescription,
    description,
    colors:
      Array.isArray(req.body.colors) && req.body.colors.length > 0
        ? req.body.colors.map((c: unknown) => String(c))
        : ['Black', 'White'],
    sizes:
      Array.isArray(req.body.sizes) && req.body.sizes.length > 0
        ? req.body.sizes.map((s: unknown) => String(s))
        : ['Size S', 'Size M', 'Size L', 'Size XL'],
    tags:
      Array.isArray(req.body.tags) && req.body.tags.length > 0
        ? req.body.tags.map((t: unknown) => String(t))
        : ['Fashion'],
    sku: String(req.body.sku || `CZ-${category.slice(0, 2).toUpperCase()}-${String(nextId).padStart(2, '0')}`),
    weight: String(req.body.weight || '0.35 kg'),
    dimensions: String(req.body.dimensions || '65 x 48 x 2 cm'),
    materials: String(req.body.materials || '100% Cotton'),
    rating,
    popularity: Number.isFinite(Number(req.body.popularity)) ? Number(req.body.popularity) : 80,
    isNew: req.body.isNew !== undefined ? Boolean(req.body.isNew) : true,
    isBestSeller: Boolean(req.body.isBestSeller),
    isFeatured: Boolean(req.body.isFeatured),
    isSale: Boolean(req.body.isSale),
  };

  db.products.push(newProduct);
  saveDb(db);
  res.status(201).json(newProduct);
});

// Update product
app.put('/api/products/:id', requireAuth, requireAdmin, (req: Request, res: Response) => {
  const db = loadDb();
  const id = Number(req.params.id);
  const index = db.products.findIndex((p) => p.id === id);
  if (index === -1) {
    res.status(404).json({ message: 'Product not found' });
    return;
  }

  const updates: Partial<Product> = {};

  if (req.body.name !== undefined) {
    const name = String(req.body.name).trim();
    if (!name) {
      res.status(400).json({ message: 'Product name cannot be empty.' });
      return;
    }
    updates.name = name;
  }

  if (req.body.price !== undefined) {
    const price = Number(req.body.price);
    if (!Number.isFinite(price) || price <= 0) {
      res.status(400).json({ message: 'Price must be a number greater than 0.' });
      return;
    }
    updates.price = Number(price.toFixed(2));
  }

  if (req.body.category !== undefined) {
    const cat = String(req.body.category).trim().toLowerCase();
    if (!ALLOWED_CATEGORIES.includes(cat as Product['category'])) {
      res.status(400).json({ message: `Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}` });
      return;
    }
    updates.category = cat as Product['category'];
  }

  if (req.body.rating !== undefined) {
    const rating = Number(req.body.rating);
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      res.status(400).json({ message: 'Rating must be a number between 1 and 5.' });
      return;
    }
    updates.rating = rating;
  }

  if (req.body.image !== undefined) updates.image = String(req.body.image).trim();
  if (Array.isArray(req.body.gallery)) updates.gallery = req.body.gallery.map(String);
  if (req.body.shortDescription !== undefined) updates.shortDescription = String(req.body.shortDescription).trim();
  if (req.body.description !== undefined) updates.description = String(req.body.description).trim();
  if (Array.isArray(req.body.colors)) updates.colors = req.body.colors.map(String);
  if (Array.isArray(req.body.sizes)) updates.sizes = req.body.sizes.map(String);
  if (Array.isArray(req.body.tags)) updates.tags = req.body.tags.map(String);
  if (req.body.sku !== undefined) updates.sku = String(req.body.sku).trim();
  if (req.body.weight !== undefined) updates.weight = String(req.body.weight).trim();
  if (req.body.dimensions !== undefined) updates.dimensions = String(req.body.dimensions).trim();
  if (req.body.materials !== undefined) updates.materials = String(req.body.materials).trim();
  if (req.body.popularity !== undefined && Number.isFinite(Number(req.body.popularity))) {
    updates.popularity = Number(req.body.popularity);
  }
  if (req.body.isNew !== undefined) updates.isNew = Boolean(req.body.isNew);
  if (req.body.isBestSeller !== undefined) updates.isBestSeller = Boolean(req.body.isBestSeller);
  if (req.body.isFeatured !== undefined) updates.isFeatured = Boolean(req.body.isFeatured);
  if (req.body.isSale !== undefined) updates.isSale = Boolean(req.body.isSale);

  const existing = db.products[index];
  const updated: Product = {
    ...existing,
    ...updates,
  };

  db.products[index] = updated;
  saveDb(db);
  res.json(updated);
});

// Delete product
app.delete('/api/products/:id', requireAuth, requireAdmin, (req: Request, res: Response) => {
  const db = loadDb();
  const id = Number(req.params.id);
  const before = db.products.length;
  db.products = db.products.filter((p) => p.id !== id);
  if (db.products.length === before) {
    res.status(404).json({ message: 'Product not found' });
    return;
  }
  delete db.reviews[id];
  for (const sessionId of Object.keys(db.cartSessions)) {
    db.cartSessions[sessionId] = db.cartSessions[sessionId].filter((item) => item.productId !== id);
  }
  for (const sessionId of Object.keys(db.wishlistSessions)) {
    db.wishlistSessions[sessionId] = db.wishlistSessions[sessionId].filter((wId) => wId !== id);
  }
  saveDb(db);
  res.json({ deleted: true, id });
});

// Cart helpers
function slugifyCartPart(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildCartItemId(productId: number, size: string, color: string): string {
  const parts = [String(productId)];
  const s = slugifyCartPart(size);
  const c = slugifyCartPart(color);
  if (s) parts.push(s);
  if (c) parts.push(c);
  return parts.join('-');
}

function formatCartResponse(cart: CartItem[]) {
  const itemCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = Number(
    cart.reduce((sum, item) => sum + item.price * item.qty, 0).toFixed(2)
  );
  return { items: cart, itemCount, subtotal };
}

function getSessionId(req: Request): string {
  const sessionId = String(req.header('X-Coza-Session') || '').trim();
  return /^[a-z0-9-]{20,80}$/i.test(sessionId) ? sessionId : 'anonymous';
}

function getSessionCart(db: ReturnType<typeof loadDb>, sessionId: string): CartItem[] {
  return (db.cartSessions[sessionId] ??= []);
}

function getSessionWishlist(db: ReturnType<typeof loadDb>, sessionId: string): number[] {
  return (db.wishlistSessions[sessionId] ??= []);
}

// Cart routes
app.get('/api/cart', (req: Request, res: Response) => {
  const db = loadDb();
  res.json(formatCartResponse(getSessionCart(db, getSessionId(req))));
});

app.post('/api/cart', (req: Request, res: Response) => {
  const db = loadDb();
  const cart = getSessionCart(db, getSessionId(req));
  const productId = Number(req.body.productId);
  if (!Number.isInteger(productId) || productId <= 0) {
    res.status(400).json({ message: 'Valid productId is required' });
    return;
  }
  const product = db.products.find((p) => p.id === productId);
  if (!product) {
    res.status(404).json({ message: 'Product not found' });
    return;
  }

  const qty = Math.min(99, Math.max(1, Math.floor(Number(req.body.qty) || 1)));
  const size = String(req.body.size || '').trim();
  const color = String(req.body.color || '').trim();
  const itemId = buildCartItemId(product.id, size, color);

  const existing = cart.find((i) => i.id === itemId);
  if (existing) {
    existing.qty = Math.min(99, existing.qty + qty);
  } else {
    cart.push({
      id: itemId,
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty,
      size,
      color,
    });
  }

  saveDb(db);
  res.status(201).json({
    itemId,
    ...formatCartResponse(cart),
  });
});

app.put('/api/cart/:itemId', (req: Request, res: Response) => {
  const db = loadDb();
  const cart = getSessionCart(db, getSessionId(req));
  const itemId = String(req.params.itemId);
  const item = cart.find((i) => i.id === itemId);
  if (!item) {
    res.status(404).json({ message: 'Cart item not found' });
    return;
  }

  const qty = Math.min(99, Math.max(1, Math.floor(Number(req.body.qty) || 1)));
  item.qty = qty;
  saveDb(db);
  res.json(formatCartResponse(cart));
});

app.delete('/api/cart/:itemId', (req: Request, res: Response) => {
  const db = loadDb();
  const sessionId = getSessionId(req);
  const cart = getSessionCart(db, sessionId);
  const itemId = String(req.params.itemId);
  const before = cart.length;
  db.cartSessions[sessionId] = cart.filter((i) => i.id !== itemId);
  if (db.cartSessions[sessionId].length === before) {
    res.status(404).json({ message: 'Cart item not found' });
    return;
  }
  saveDb(db);
  res.json({
    removedItemId: itemId,
    ...formatCartResponse(db.cartSessions[sessionId]),
  });
});

app.delete('/api/cart', (req: Request, res: Response) => {
  const db = loadDb();
  const sessionId = getSessionId(req);
  db.cartSessions[sessionId] = [];
  saveDb(db);
  res.json(formatCartResponse(db.cartSessions[sessionId]));
});

// Wishlist routes
app.get('/api/wishlist', (req: Request, res: Response) => {
  const db = loadDb();
  const wishlist = getSessionWishlist(db, getSessionId(req));
  const idSet = new Set(wishlist);
  const products = db.products.filter((p) => idSet.has(p.id));
  res.json({
    count: products.length,
    productIds: wishlist,
    products,
  });
});

app.post('/api/wishlist', (req: Request, res: Response) => {
  const db = loadDb();
  const wishlist = getSessionWishlist(db, getSessionId(req));
  const productId = Number(req.body.productId);
  if (!Number.isInteger(productId) || productId <= 0) {
    res.status(400).json({ message: 'Valid productId is required' });
    return;
  }
  const product = db.products.find((p) => p.id === productId);
  if (!product) {
    res.status(404).json({ message: 'Product not found' });
    return;
  }

  const alreadyExists = wishlist.includes(productId);
  if (!alreadyExists) {
    wishlist.push(productId);
    saveDb(db);
  }

  const idSet = new Set(wishlist);
  res.status(alreadyExists ? 200 : 201).json({
    added: !alreadyExists,
    message: alreadyExists
      ? `${product.name} is already in your wishlist.`
      : `${product.name} added to your wishlist!`,
    count: wishlist.length,
    productIds: wishlist,
    products: db.products.filter((p) => idSet.has(p.id)),
  });
});

app.delete('/api/wishlist/:productId', (req: Request, res: Response) => {
  const db = loadDb();
  const sessionId = getSessionId(req);
  const wishlist = getSessionWishlist(db, sessionId);
  const productId = Number(req.params.productId);
  const before = wishlist.length;
  db.wishlistSessions[sessionId] = wishlist.filter((id) => id !== productId);
  if (db.wishlistSessions[sessionId].length === before) {
    res.status(404).json({ message: 'Product not found in wishlist' });
    return;
  }
  saveDb(db);
  const currentWishlist = db.wishlistSessions[sessionId];
  const idSet = new Set(currentWishlist);
  res.json({
    removedProductId: productId,
    count: currentWishlist.length,
    productIds: currentWishlist,
    products: db.products.filter((p) => idSet.has(p.id)),
  });
});

app.delete('/api/wishlist', (req: Request, res: Response) => {
  const db = loadDb();
  const sessionId = getSessionId(req);
  db.wishlistSessions[sessionId] = [];
  saveDb(db);
  res.json({ count: 0, productIds: [], products: [] });
});

// Product Reviews
app.get('/api/products/:id/reviews', (req: Request, res: Response) => {
  const db = loadDb();
  const id = Number(req.params.id);
  const product = db.products.find((p) => p.id === id);
  if (!product) {
    res.status(404).json({ message: 'Product not found' });
    return;
  }
  res.json(db.reviews[id] ?? []);
});

app.post('/api/products/:id/reviews', (req: Request, res: Response) => {
  const db = loadDb();
  const id = Number(req.params.id);
  const product = db.products.find((p) => p.id === id);
  if (!product) {
    res.status(404).json({ message: 'Product not found' });
    return;
  }

  const author = String(req.body.author || '').trim();
  const email = String(req.body.email || '').trim();
  const comment = String(req.body.comment || '').trim();

  if (!author || !email || !comment) {
    res.status(400).json({ message: 'author, email, and comment are required' });
    return;
  }
  if (!EMAIL_REGEX.test(email)) {
    res.status(400).json({ message: 'Please enter a valid email address.' });
    return;
  }

  let rating = 5;
  if (req.body.rating !== undefined) {
    const parsedRating = Number(req.body.rating);
    if (!Number.isFinite(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      res.status(400).json({ message: 'rating must be a number between 1 and 5' });
      return;
    }
    rating = Math.round(parsedRating);
  }

  const newReview: ProductReview = {
    id: `rev-${Date.now()}`,
    author,
    email,
    rating,
    comment,
    date: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }),
  };

  db.reviews[id] = [newReview, ...(db.reviews[id] ?? [])];
  saveDb(db);
  res.status(201).json(newReview);
});

// Coupon Validation
app.post('/api/coupons/validate', (req: Request, res: Response) => {
  const code = String(req.body.code || '').trim().toUpperCase();
  const rate = COUPONS[code] ?? 0;
  if (!rate) {
    res.json({
      valid: false,
      code,
      discountRate: 0,
      message: 'Invalid coupon code. Try SAVE10, WELCOME15, or COZA20.',
    });
    return;
  }
  res.json({
    valid: true,
    code,
    discountRate: rate,
    message: `Coupon ${code} applied (${Math.round(rate * 100)}% off)!`,
  });
});

// Orders
// Admin only: view all customer orders
app.get('/api/orders', requireAuth, requireAdmin, (_req: Request, res: Response) => {
  const db = loadDb();
  res.json(db.orders);
});

// Authenticated user: view own orders
app.get('/api/orders/my', requireAuth, (req: Request, res: Response) => {
  const db = loadDb();
  const userId = req.user!.id;
  const orders = db.orders.filter((o) => o.userId === userId);
  res.json(orders);
});

// Authenticated user (owner) or admin: view single order
app.get('/api/orders/:orderNumber', requireAuth, (req: Request, res: Response) => {
  const db = loadDb();
  const target = String(req.params.orderNumber).trim().toUpperCase();
  const order = db.orders.find((o) => o.orderNumber.toUpperCase() === target);
  if (!order) {
    res.status(404).json({ message: 'Order not found' });
    return;
  }
  if (req.user!.role !== 'admin' && order.userId !== req.user!.id) {
    res.status(403).json({ message: 'You do not have permission to view this order.' });
    return;
  }
  res.json(order);
});

// Admin only: update order status
app.put('/api/orders/:orderNumber/status', requireAuth, requireAdmin, (req: Request, res: Response) => {
  const db = loadDb();
  const target = String(req.params.orderNumber).trim().toUpperCase();
  const allowedStatuses: Order['status'][] = ['Confirmed', 'Processing', 'Shipped', 'Delivered'];
  const status = String(req.body.status || '') as Order['status'];
  if (!allowedStatuses.includes(status)) {
    res.status(400).json({ message: `Status must be one of: ${allowedStatuses.join(', ')}` });
    return;
  }
  const order = db.orders.find((o) => o.orderNumber.toUpperCase() === target);
  if (!order) {
    res.status(404).json({ message: 'Order not found' });
    return;
  }
  order.status = status;
  saveDb(db);
  res.json(order);
});

// Authenticated users only: create order
app.post('/api/orders', requireAuth, (req: Request, res: Response) => {
  const db = loadDb();
  const fullName = String(req.body.fullName || '').trim();
  const email = String(req.body.email || '').trim();
  const phone = String(req.body.phone || '').trim();
  const address = String(req.body.address || '').trim();
  const city = String(req.body.city || 'Phnom Penh').trim();
  const country = String(req.body.country || 'Cambodia').trim();
  const paymentMethod = (['card', 'cod', 'bank'].includes(req.body.paymentMethod)
    ? req.body.paymentMethod
    : 'cod') as Order['paymentMethod'];
  const shippingMethod = req.body.shippingMethod === 'express' ? 'express' : 'standard';
  const notes = String(req.body.notes || '').trim();
  const couponCode = String(req.body.couponCode || '').trim().toUpperCase();
  const rawItems = Array.isArray(req.body.items) ? req.body.items : [];

  if (!fullName || !email || !phone || !address || rawItems.length === 0) {
    res.status(400).json({ message: 'fullName, email, phone, address, and items are required' });
    return;
  }
  if (!EMAIL_REGEX.test(email)) {
    res.status(400).json({ message: 'Please enter a valid email address.' });
    return;
  }

  const verifiedItems: OrderItem[] = [];
  for (const item of rawItems) {
    const product = db.products.find((p) => p.id === Number(item.productId));
    if (!product) continue;
    const qty = Math.min(99, Math.max(1, Math.floor(Number(item.qty) || 1)));
    verifiedItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      qty,
      size: String(item.size || ''),
      color: String(item.color || ''),
    });
  }

  if (verifiedItems.length === 0) {
    res.status(400).json({ message: 'No valid products in order' });
    return;
  }

  const subtotal = verifiedItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const discountRate = COUPONS[couponCode] ?? 0;
  const discount = Number((subtotal * discountRate).toFixed(2));
  const shippingCost = shippingMethod === 'express' ? 20 : subtotal >= 100 ? 0 : 10;
  const total = Number(Math.max(0, subtotal - discount + shippingCost).toFixed(2));

  const order: Order = {
    orderNumber: `CZ-${Math.floor(100000 + Math.random() * 900000)}`,
    userId: req.user!.id,
    customerEmail: req.user!.email,
    fullName,
    email,
    phone,
    address,
    city,
    country,
    paymentMethod,
    notes,
    shippingMethod,
    couponCode: discountRate > 0 ? couponCode : '',
    items: verifiedItems,
    subtotal: Number(subtotal.toFixed(2)),
    discount,
    shippingCost,
    total,
    status: 'Confirmed',
    createdAt: new Date().toISOString(),
  };

  db.orders.unshift(order);
  saveDb(db);
  res.status(201).json(order);
});

// Blog
app.get('/api/blog', (req: Request, res: Response) => {
  const db = loadDb();
  const q = String(req.query.search || '').trim().toLowerCase();
  const category = String(req.query.category || '').trim();
  const archive = String(req.query.archive || '').trim();
  const tag = String(req.query.tag || '').trim();

  const posts = db.blogPosts.filter((post) => {
    if (category && !post.categories.some((c) => c.toLowerCase() === category.toLowerCase())) return false;
    if (archive && post.archiveKey.toLowerCase() !== archive.toLowerCase()) return false;
    if (tag && !post.tags.some((t) => t.toLowerCase() === tag.toLowerCase())) return false;
    if (q) {
      const text = [post.title, post.excerpt, ...post.categories, ...post.tags]
        .join(' ')
        .toLowerCase();
      if (!text.includes(q)) return false;
    }
    return true;
  });

  res.json(posts);
});

app.get('/api/blog/:id', (req: Request, res: Response) => {
  const db = loadDb();
  const id = Number(req.params.id);
  const post = db.blogPosts.find((p) => p.id === id);
  if (!post) {
    res.status(404).json({ message: 'Blog post not found' });
    return;
  }
  res.json(post);
});

app.get('/api/blog/:id/comments', (req: Request, res: Response) => {
  const db = loadDb();
  const id = Number(req.params.id);
  const post = db.blogPosts.find((p) => p.id === id);
  if (!post) {
    res.status(404).json({ message: 'Blog post not found' });
    return;
  }
  const saved = db.blogComments[id] ?? [];
  res.json([...saved, ...post.initialComments]);
});

app.post('/api/blog/:id/comments', (req: Request, res: Response) => {
  const db = loadDb();
  const id = Number(req.params.id);
  const post = db.blogPosts.find((p) => p.id === id);
  if (!post) {
    res.status(404).json({ message: 'Blog post not found' });
    return;
  }

  const author = String(req.body.author || '').trim();
  const email = String(req.body.email || '').trim();
  const content = String(req.body.content || '').trim();
  const website = String(req.body.website || '').trim();

  if (!author || !email || !content) {
    res.status(400).json({ message: 'author, email, and content are required' });
    return;
  }
  if (!EMAIL_REGEX.test(email)) {
    res.status(400).json({ message: 'Please enter a valid email address.' });
    return;
  }

  const newComment: BlogComment = {
    id: `bc-${Date.now()}`,
    author,
    email,
    website: website || undefined,
    content,
    date: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }),
  };

  db.blogComments[id] = [newComment, ...(db.blogComments[id] ?? [])];
  saveDb(db);
  res.status(201).json(newComment);
});

// Contact
app.get('/api/contact', requireAuth, requireAdmin, (_req: Request, res: Response) => {
  const db = loadDb();
  res.json(db.contactMessages);
});

app.post('/api/contact', (req: Request, res: Response) => {
  const db = loadDb();
  const email = String(req.body.email || '').trim();
  const message = String(req.body.message || '').trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email) || message.length < 5) {
    res.status(400).json({ message: 'Valid email and message (min 5 chars) are required' });
    return;
  }

  const entry = {
    id: `msg-${Date.now()}`,
    email,
    message,
    createdAt: new Date().toISOString(),
  };

  db.contactMessages.unshift(entry);
  saveDb(db);
  res.status(201).json(entry);
});

// Newsletter
app.post('/api/newsletter', (req: Request, res: Response) => {
  const db = loadDb();
  const email = String(req.body.email || '').trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    res.status(400).json({ message: 'Valid email is required' });
    return;
  }

  const exists = db.newsletter.some((s) => s.email === email);
  if (!exists) {
    db.newsletter.push({
      email,
      subscribedAt: new Date().toISOString(),
    });
    saveDb(db);
  }

  res.status(201).json({
    subscribed: true,
    email,
    message: exists ? 'You are already subscribed!' : 'Subscribed successfully!',
  });
});

// JSON 404 for unknown API routes
app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ message: 'API endpoint not found' });
});

// Error handler (including malformed JSON bodies)
app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, _next: NextFunction) => {
  if (err.type === 'entity.parse.failed') {
    res.status(400).json({ message: 'Invalid JSON payload.' });
    return;
  }
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Coza Store API running at http://localhost:${PORT}`);
  console.log(`Swagger UI available at http://localhost:${PORT}/swagger`);
});
