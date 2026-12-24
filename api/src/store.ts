import fs from 'fs';
import path from 'path';
import { hashPassword } from './auth';
import { CartItem, DatabaseSchema, Product, BlogPost, User } from './types';

const DB_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

const SEED_PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Esprit Ruffle Shirt',
    price: 16.64,
    category: 'women',
    image: 'images/product-01.jpg',
    gallery: ['images/product-01.jpg', 'images/product-detail-01.jpg', 'images/product-detail-02.jpg'],
    shortDescription: 'Lightweight everyday ruffle shirt tailored for effortless movement and breathable all-day comfort.',
    description: 'Crafted from soft cotton-blend fabric with delicate ruffle accents along the placket, the Esprit Ruffle Shirt transitions seamlessly from weekday office wear to relaxed weekend outings.',
    colors: ['White', 'Blue', 'Grey'],
    sizes: ['Size S', 'Size M', 'Size L', 'Size XL'],
    tags: ['Fashion', 'Streetstyle', 'Crafts'],
    sku: 'CZ-WM-01',
    weight: '0.32 kg',
    dimensions: '68 x 48 x 2 cm',
    materials: '70% Cotton, 30% Linen',
    rating: 4.5,
    popularity: 92,
    isBestSeller: true,
    isFeatured: true,
  },
  {
    id: 2,
    name: 'Herschel supply',
    price: 35.31,
    category: 'women',
    image: 'images/product-02.jpg',
    gallery: ['images/product-02.jpg', 'images/product-detail-02.jpg', 'images/product-detail-03.jpg'],
    shortDescription: 'Clean minimalist top with structured silhouette designed for modern everyday styling.',
    description: 'A crisp wardrobe staple featuring smooth stitching, breathable drape, and effortless layering versatility.',
    colors: ['White', 'Black', 'Grey'],
    sizes: ['Size S', 'Size M', 'Size L', 'Size XL'],
    tags: ['Fashion', 'Lifestyle'],
    sku: 'CZ-WM-02',
    weight: '0.36 kg',
    dimensions: '66 x 50 x 2 cm',
    materials: '85% Cotton, 15% Polyester',
    rating: 4.4,
    popularity: 85,
    isFeatured: true,
  },
  {
    id: 3,
    name: 'Only Check Trouser',
    price: 25.5,
    category: 'men',
    image: 'images/product-03.jpg',
    gallery: ['images/product-03.jpg', 'images/product-detail-01.jpg', 'images/product-detail-03.jpg'],
    shortDescription: 'Tailored slim-fit check trousers with subtle stretch for refined daily comfort.',
    description: 'Designed with a sharp tapered leg and classic micro-check weave, these trousers bring tailored polish without sacrificing comfort.',
    colors: ['Grey', 'Blue', 'Black'],
    sizes: ['Size S', 'Size M', 'Size L', 'Size XL'],
    tags: ['Streetstyle', 'Denim', 'Fashion'],
    sku: 'CZ-MN-03',
    weight: '0.52 kg',
    dimensions: '102 x 40 x 3 cm',
    materials: '65% Polyester, 32% Viscose, 3% Elastane',
    rating: 4.6,
    popularity: 88,
    isBestSeller: true,
    isNew: true,
  },
  {
    id: 4,
    name: 'Classic Trench Coat',
    price: 75.0,
    category: 'women',
    image: 'images/product-04.jpg',
    gallery: ['images/product-04.jpg', 'images/product-detail-02.jpg', 'images/product-detail-01.jpg'],
    shortDescription: 'Timeless double-breasted trench coat with belted waist and water-resistant finish.',
    description: 'Engineered from tightly woven twill with storm flaps, adjustable cuff straps, and a removable waist tie for versatile styling across seasons.',
    colors: ['Green', 'Grey', 'Black'],
    sizes: ['Size S', 'Size M', 'Size L', 'Size XL'],
    tags: ['Fashion', 'Lifestyle', 'Streetstyle'],
    sku: 'CZ-WM-04',
    weight: '0.89 kg',
    dimensions: '110 x 54 x 4 cm',
    materials: '60% Cotton, 40% Polyester',
    rating: 4.9,
    popularity: 97,
    isBestSeller: true,
    isFeatured: true,
    isNew: true,
  },
  {
    id: 5,
    name: 'Front Pocket Jumper',
    price: 34.75,
    category: 'women',
    image: 'images/product-05.jpg',
    gallery: ['images/product-05.jpg', 'images/product-detail-03.jpg', 'images/product-detail-01.jpg'],
    shortDescription: 'Cozy fine-knit jumper finished with minimalist front patch pockets and ribbed trim.',
    description: 'Knit from ultra-soft yarn that keeps warmth without bulk, combining casual utility with refined knitwear craftsmanship.',
    colors: ['Grey', 'Blue', 'Red'],
    sizes: ['Size S', 'Size M', 'Size L', 'Size XL'],
    tags: ['Lifestyle', 'Crafts', 'Fashion'],
    sku: 'CZ-WM-05',
    weight: '0.45 kg',
    dimensions: '64 x 52 x 3 cm',
    materials: '50% Acrylic, 30% Cotton, 20% Wool',
    rating: 4.3,
    popularity: 79,
    isNew: true,
  },
  {
    id: 6,
    name: 'Vintage Inspired Classic',
    price: 93.2,
    category: 'watches',
    image: 'images/product-06.jpg',
    gallery: ['images/product-06.jpg', 'images/product-detail-01.jpg', 'images/product-detail-02.jpg'],
    shortDescription: 'Minimalist quartz timepiece pairing a brushed metal case with a supple leather strap.',
    description: 'Mid-century dress watch featuring a clean dial, mineral crystal, Japanese quartz movement, and water resistance up to 3 ATM.',
    colors: ['Black', 'Grey', 'White'],
    sizes: ['One Size'],
    tags: ['Lifestyle', 'Crafts'],
    sku: 'CZ-WT-06',
    weight: '0.14 kg',
    dimensions: '40 x 40 x 9 mm',
    materials: 'Stainless Steel, Genuine Leather',
    rating: 4.8,
    popularity: 95,
    isBestSeller: true,
    isFeatured: true,
  },
  {
    id: 7,
    name: 'Shirt in Stretch Cotton',
    price: 52.66,
    category: 'women',
    image: 'images/product-07.jpg',
    gallery: ['images/product-07.jpg', 'images/product-detail-02.jpg', 'images/product-detail-03.jpg'],
    shortDescription: 'Crisp button-down crafted from breathable stretch cotton for a flattering fit.',
    description: 'A polished essential upgraded with gentle four-way stretch, spread collar, and easy-care fabric.',
    colors: ['Blue', 'White', 'Grey'],
    sizes: ['Size S', 'Size M', 'Size L', 'Size XL'],
    tags: ['Fashion', 'Streetstyle'],
    sku: 'CZ-WM-07',
    weight: '0.35 kg',
    dimensions: '68 x 49 x 2 cm',
    materials: '96% Cotton, 4% Elastane',
    rating: 4.5,
    popularity: 82,
    isSale: true,
  },
  {
    id: 8,
    name: 'Pieces Metallic Printed',
    price: 18.96,
    category: 'women',
    image: 'images/product-08.jpg',
    gallery: ['images/product-08.jpg', 'images/product-detail-01.jpg', 'images/product-detail-03.jpg'],
    shortDescription: 'Soft jersey tee highlighted with subtle metallic graphics for effortless edge.',
    description: 'Designed for easy off-duty outfits, this lightweight tee balances relaxed proportions with metallic detailing.',
    colors: ['White', 'Grey', 'Black'],
    sizes: ['Size S', 'Size M', 'Size L', 'Size XL'],
    tags: ['Streetstyle', 'Fashion'],
    sku: 'CZ-WM-08',
    weight: '0.24 kg',
    dimensions: '64 x 46 x 2 cm',
    materials: '100% Organic Cotton',
    rating: 4.1,
    popularity: 74,
    isSale: true,
  },
  {
    id: 9,
    name: 'Converse All Star Hi Plimsolls',
    price: 75.0,
    category: 'shoes',
    image: 'images/product-09.jpg',
    gallery: ['images/product-09.jpg', 'images/product-detail-02.jpg', 'images/product-detail-03.jpg'],
    shortDescription: 'Iconic high-top canvas sneakers with vulcanized rubber sole and cushioned insole.',
    description: 'An unmistakable streetstyle classic rebuilt for modern comfort with durable woven canvas uppers and grippy rubber outsole.',
    colors: ['Black', 'White', 'Blue', 'Red'],
    sizes: ['EU 38', 'EU 39', 'EU 40', 'EU 41', 'EU 42', 'EU 43'],
    tags: ['Streetstyle', 'Lifestyle', 'Denim'],
    sku: 'CZ-SH-09',
    weight: '0.78 kg',
    dimensions: '32 x 20 x 12 cm',
    materials: 'Canvas Upper, Rubber Sole',
    rating: 4.9,
    popularity: 99,
    isBestSeller: true,
    isFeatured: true,
  },
  {
    id: 10,
    name: 'Femme T-Shirt In Stripe',
    price: 25.85,
    category: 'women',
    image: 'images/product-10.jpg',
    gallery: ['images/product-10.jpg', 'images/product-detail-01.jpg', 'images/product-detail-02.jpg'],
    shortDescription: 'Breton-inspired striped t-shirt spun from ultra-soft combed cotton.',
    description: 'Bring timeless coastal energy to your rotation with yarn-dyed stripes that resist fading wash after wash.',
    colors: ['Blue', 'White', 'Red'],
    sizes: ['Size S', 'Size M', 'Size L', 'Size XL'],
    tags: ['Fashion', 'Lifestyle'],
    sku: 'CZ-WM-10',
    weight: '0.26 kg',
    dimensions: '63 x 46 x 2 cm',
    materials: '100% Combed Cotton',
    rating: 4.4,
    popularity: 80,
    isNew: true,
  },
  {
    id: 11,
    name: 'Herschel supply',
    price: 63.16,
    category: 'men',
    image: 'images/product-11.jpg',
    gallery: ['images/product-11.jpg', 'images/product-detail-03.jpg', 'images/product-detail-01.jpg'],
    shortDescription: 'Everyday men’s button shirt cut in breathable woven cotton with tailored collar.',
    description: 'Built for daily versatility, balancing refined tailoring with durable cotton poplin.',
    colors: ['Blue', 'White', 'Green'],
    sizes: ['Size S', 'Size M', 'Size L', 'Size XL'],
    tags: ['Fashion', 'Streetstyle', 'Denim'],
    sku: 'CZ-MN-11',
    weight: '0.41 kg',
    dimensions: '74 x 52 x 2 cm',
    materials: '100% Cotton Poplin',
    rating: 4.6,
    popularity: 87,
    isBestSeller: true,
  },
  {
    id: 12,
    name: 'Herschel supply',
    price: 63.15,
    category: 'men',
    image: 'images/product-12.jpg',
    gallery: ['images/product-12.jpg', 'images/product-detail-02.jpg', 'images/product-detail-03.jpg'],
    shortDescription: 'Classic leather belt and men’s accessory set with matte metallic buckle.',
    description: 'Crafted from full-grain vegetable-tanned leather designed to develop a rich patina with wear.',
    colors: ['Black', 'Grey', 'Green'],
    sizes: ['Size S', 'Size M', 'Size L', 'Size XL'],
    tags: ['Crafts', 'Lifestyle', 'Fashion'],
    sku: 'CZ-MN-12',
    weight: '0.28 kg',
    dimensions: '105 x 3.5 x 0.4 cm',
    materials: '100% Full-Grain Leather',
    rating: 4.7,
    popularity: 86,
    isFeatured: true,
  },
  {
    id: 13,
    name: 'T-Shirt with Sleeve',
    price: 18.49,
    category: 'women',
    image: 'images/product-13.jpg',
    gallery: ['images/product-13.jpg', 'images/product-detail-01.jpg', 'images/product-detail-03.jpg'],
    shortDescription: 'Minimalist short-sleeve tee with rolled cuffs and breathable jersey knit.',
    description: 'A foundational everyday layer spun from airy jersey cotton with slightly relaxed shoulders.',
    colors: ['White', 'Grey', 'Red'],
    sizes: ['Size S', 'Size M', 'Size L', 'Size XL'],
    tags: ['Fashion', 'Streetstyle'],
    sku: 'CZ-WM-13',
    weight: '0.22 kg',
    dimensions: '62 x 45 x 2 cm',
    materials: '95% Cotton, 5% Spandex',
    rating: 4.2,
    popularity: 76,
    isSale: true,
  },
  {
    id: 14,
    name: 'Pretty Little Thing',
    price: 54.79,
    category: 'women',
    image: 'images/product-14.jpg',
    gallery: ['images/product-14.jpg', 'images/product-detail-02.jpg', 'images/product-detail-01.jpg'],
    shortDescription: 'Elegant tailored piece featuring clean lines and flattering modern drape.',
    description: 'Pairs fluid tailoring with refined seam work for effortless day-to-evening transitions.',
    colors: ['Red', 'Black', 'White'],
    sizes: ['Size S', 'Size M', 'Size L', 'Size XL'],
    tags: ['Fashion', 'Lifestyle'],
    sku: 'CZ-WM-14',
    weight: '0.38 kg',
    dimensions: '70 x 46 x 2 cm',
    materials: '75% Viscose, 25% Polyester',
    rating: 4.5,
    popularity: 83,
    isNew: true,
  },
  {
    id: 15,
    name: 'Mini Silver Mesh Watch',
    price: 86.85,
    category: 'watches',
    image: 'images/product-15.jpg',
    gallery: ['images/product-15.jpg', 'images/product-detail-03.jpg', 'images/product-detail-02.jpg'],
    shortDescription: 'Sleek stainless steel mesh watch with minimalist dial and slim profile.',
    description: 'Adjustable Milanese strap, luminous indices, reliable quartz movement, and a featherlight 7 mm case.',
    colors: ['Grey', 'White', 'Black'],
    sizes: ['One Size'],
    tags: ['Lifestyle', 'Crafts', 'Fashion'],
    sku: 'CZ-WT-15',
    weight: '0.11 kg',
    dimensions: '32 x 32 x 7 mm',
    materials: '316L Stainless Steel',
    rating: 4.8,
    popularity: 94,
    isBestSeller: true,
    isFeatured: true,
  },
  {
    id: 16,
    name: 'Square Neck Back',
    price: 29.64,
    category: 'women',
    image: 'images/product-16.jpg',
    gallery: ['images/product-16.jpg', 'images/product-detail-01.jpg', 'images/product-detail-02.jpg'],
    shortDescription: 'Contemporary square-neck top with sleek contoured fit and soft stretch knit.',
    description: 'Framed by an architectural square neckline front and back, flattering solo or layered.',
    colors: ['Black', 'White', 'Green'],
    sizes: ['Size S', 'Size M', 'Size L', 'Size XL'],
    tags: ['Fashion', 'Streetstyle'],
    sku: 'CZ-WM-16',
    weight: '0.25 kg',
    dimensions: '58 x 42 x 2 cm',
    materials: '92% Modal, 8% Elastane',
    rating: 4.4,
    popularity: 81,
    isNew: true,
    isSale: true,
  },
];

const SEED_BLOG_POSTS: BlogPost[] = [
  {
    id: 1,
    title: '8 Inspiring Ways to Wear Dresses in the Winter',
    image: 'images/blog-04.jpg',
    day: '22',
    monthYear: 'Jan 2026',
    archiveKey: 'January 2026',
    author: 'Admin',
    categories: ['Fashion', 'StreetStyle'],
    tags: ['Streetstyle', 'Crafts', 'Fashion'],
    excerpt: 'Class aptent taciti sociosqu ad litora torquent per conubia nostra, per inceptos himenaeos. Fusce eget dictum tortor. Donec dictum vitae sapien eu varius.',
    paragraphs: [
      'Winter styling does not mean packing away your favorite dresses until spring. With thoughtful layering, textured knitwear, and structured outerwear, lightweight silhouettes become effortless cold-weather staples.',
      'Start with a fitted turtleneck underneath a slip dress or layer an oversized wool cardigan over a floral midi. Complete the look with ankle boots, opaque tights, and a tailored trench coat.',
      'Accessories make the transition feel intentional. A minimalist leather belt defines the waist over chunky layers, while a classic watch and structured tote tie the palette together.',
    ],
    initialComments: [
      {
        id: 'c-101',
        author: 'Sophia Chan',
        email: 'sophia@example.com',
        content: 'Layering a turtleneck under a midi dress completely changed my winter wardrobe!',
        date: 'Jan 24, 2026',
      },
    ],
  },
  {
    id: 2,
    title: 'The Great Big List of Men’s Gifts for the Holidays',
    image: 'images/blog-05.jpg',
    day: '18',
    monthYear: 'Jan 2026',
    archiveKey: 'January 2026',
    author: 'Admin',
    categories: ['Lifestyle', 'Fashion'],
    tags: ['Lifestyle', 'Denim', 'Fashion'],
    excerpt: 'From timeless watches and full-grain leather accessories to crisp poplin shirts, explore our curated gift guide for every style personality.',
    paragraphs: [
      'Finding a thoughtful gift is all about choosing versatile pieces he will reach for week after week.',
      'For those who appreciate subtle craftsmanship, minimalist timepieces and vegetable-tanned leather accessories offer lasting appeal.',
      'Stick to a refined neutral palette—navy, charcoal, black, and crisp white—so every piece pairs effortlessly.',
    ],
    initialComments: [
      {
        id: 'c-102',
        author: 'Daniel Kim',
        email: 'daniel@example.com',
        content: 'The vintage-inspired watch and leather belt combo is spot on.',
        date: 'Jan 20, 2026',
      },
    ],
  },
  {
    id: 3,
    title: '5 Winter-to-Spring Fashion Trends to Try Now',
    image: 'images/blog-06.jpg',
    day: '16',
    monthYear: 'Dec 2025',
    archiveKey: 'December 2025',
    author: 'Admin',
    categories: ['Beauty', 'StreetStyle', 'DIY & Crafts'],
    tags: ['Fashion', 'Streetstyle', 'Crafts'],
    excerpt: 'Transitional dressing gets easier with airy cotton ruffles, relaxed stripes, clean monochrome layers, and elevated minimalist sneakers.',
    paragraphs: [
      'As temperatures shift, focus on breathable fabrics that layer easily during cool mornings and feel crisp by afternoon.',
      'Balance proportions by pairing structured outerwear with softer inner layers like square-neck knits or ruffle shirting.',
      'Invest in fewer, higher-quality staples that mix and match across seasons.',
    ],
    initialComments: [],
  },
];

function createSeedUsers(): User[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'usr-admin-1',
      fullName: 'Store Administrator',
      email: 'admin@cozastore.com',
      passwordHash: hashPassword('Admin@123'),
      role: 'admin',
      createdAt: now,
    },
    {
      id: 'usr-cust-1',
      fullName: 'Sokha Lim',
      email: 'customer@cozastore.com',
      passwordHash: hashPassword('Customer@123'),
      role: 'customer',
      createdAt: now,
    },
  ];
}

function ensureDefaultUsers(users: User[]): { users: User[]; changed: boolean } {
  let changed = false;
  const result = [...users];
  const hasAdmin = result.some((u) => u.email.toLowerCase() === 'admin@cozastore.com');
  if (!hasAdmin) {
    result.unshift({
      id: 'usr-admin-1',
      fullName: 'Store Administrator',
      email: 'admin@cozastore.com',
      passwordHash: hashPassword('Admin@123'),
      role: 'admin',
      createdAt: new Date().toISOString(),
    });
    changed = true;
  }
  const hasCustomer = result.some((u) => u.email.toLowerCase() === 'customer@cozastore.com');
  if (!hasCustomer) {
    result.push({
      id: 'usr-cust-1',
      fullName: 'Sokha Lim',
      email: 'customer@cozastore.com',
      passwordHash: hashPassword('Customer@123'),
      role: 'customer',
      createdAt: new Date().toISOString(),
    });
    changed = true;
  }
  return { users: result, changed };
}

const INITIAL_DB: DatabaseSchema = {
  users: createSeedUsers(),
  products: SEED_PRODUCTS,
  reviews: {
    1: [
      {
        id: 'r-1',
        author: 'Ariana Grande',
        email: 'ariana@example.com',
        rating: 5,
        comment: 'Super comfortable fabric and the ruffle detail looks even better in person. True to size!',
        date: 'Feb 12, 2026',
      },
    ],
    4: [
      {
        id: 'r-2',
        author: 'Sokha Lim',
        email: 'sokha@example.com',
        rating: 5,
        comment: 'Gorgeous trench coat! Lightweight enough for breezy evenings and looks very tailored.',
        date: 'Mar 04, 2026',
      },
    ],
  },
  blogPosts: SEED_BLOG_POSTS,
  blogComments: {},
  cartSessions: {},
  wishlistSessions: {},
  cart: [],
  wishlist: [],
  orders: [],
  contactMessages: [],
  newsletter: [],
};

export function loadDb(): DatabaseSchema {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DB, null, 2), 'utf8');
    return structuredClone(INITIAL_DB);
  }
  const raw = fs.readFileSync(DB_FILE, 'utf8');
  const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
  const existingUsers = Array.isArray(parsed.users) ? parsed.users : [];
  const { users, changed } = ensureDefaultUsers(existingUsers);

  const db: DatabaseSchema = {
    users,
    products: Array.isArray(parsed.products) ? parsed.products : structuredClone(SEED_PRODUCTS),
    reviews: parsed.reviews && typeof parsed.reviews === 'object' ? parsed.reviews : {},
    blogPosts: Array.isArray(parsed.blogPosts) ? parsed.blogPosts : structuredClone(SEED_BLOG_POSTS),
    blogComments: parsed.blogComments && typeof parsed.blogComments === 'object' ? parsed.blogComments : {},
    cartSessions:
      parsed.cartSessions && typeof parsed.cartSessions === 'object' && !Array.isArray(parsed.cartSessions)
        ? parsed.cartSessions as Record<string, CartItem[]>
        : {},
    wishlistSessions:
      parsed.wishlistSessions && typeof parsed.wishlistSessions === 'object' && !Array.isArray(parsed.wishlistSessions)
        ? parsed.wishlistSessions as Record<string, number[]>
        : {},
    cart: Array.isArray(parsed.cart) ? parsed.cart : [],
    wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist : [],
    orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    contactMessages: Array.isArray(parsed.contactMessages) ? parsed.contactMessages : [],
    newsletter: Array.isArray(parsed.newsletter) ? parsed.newsletter : [],
  };

  if (changed) {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
  }

  return db;
}

export function saveDb(db: DatabaseSchema): void {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}
