import { BlogPost } from '../models/blog.model';

export const BLOG_POSTS_DATA: BlogPost[] = [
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
    excerpt:
      'Class aptent taciti sociosqu ad litora torquent per conubia nostra, per inceptos himenaeos. Fusce eget dictum tortor. Donec dictum vitae sapien eu varius.',
    paragraphs: [
      'Winter styling does not mean packing away your favorite dresses until spring. With thoughtful layering, textured knitwear, and structured outerwear, lightweight silhouettes become effortless cold-weather staples.',
      'Start with a fitted turtleneck underneath a slip dress or layer an oversized wool cardigan over a floral midi. Complete the look with ankle boots, opaque tights, and a tailored trench coat for warmth and balance.',
      'Accessories make the transition feel intentional. A minimalist leather belt defines the waist over chunky layers, while a classic watch and structured tote tie the entire palette together.',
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
    excerpt:
      'From timeless watches and full-grain leather accessories to crisp poplin shirts, explore our curated gift guide for every style personality.',
    paragraphs: [
      'Finding a thoughtful gift is all about choosing versatile pieces he will reach for week after week. Start with classic foundations: a tailored check trouser, breathable stretch cotton shirting, or durable everyday footwear.',
      'For those who appreciate subtle craftsmanship, minimalist timepieces and vegetable-tanned leather accessories offer lasting appeal that gets better with every season.',
      'Stick to a refined neutral palette—navy, charcoal, black, and crisp white—so every piece pairs effortlessly with what is already in his closet.',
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
    excerpt:
      'Transitional dressing gets easier with airy cotton ruffles, relaxed stripes, clean monochrome layers, and elevated minimalist sneakers.',
    paragraphs: [
      'As temperatures shift, focus on breathable fabrics that layer easily during cool mornings and feel crisp by afternoon. Striped cotton tees, relaxed trench coats, and high-top canvas sneakers lead the charge.',
      'Balance proportions by pairing structured outerwear with softer inner layers like square-neck knits or ruffle shirting. Keep footwear classic and versatile so every outfit feels cohesive.',
      'Invest in fewer, higher-quality staples that mix and match across seasons—simplifying your morning routine while elevating your personal style.',
    ],
    initialComments: [],
  },
];

export const BLOG_CATEGORIES = [
  'Fashion',
  'Beauty',
  'StreetStyle',
  'Lifestyle',
  'DIY & Crafts',
];

export const BLOG_ARCHIVES = [
  { label: 'January 2026', count: 2 },
  { label: 'December 2025', count: 1 },
];
