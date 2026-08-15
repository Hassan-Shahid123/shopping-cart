require("dotenv").config();

const bcrypt = require("bcryptjs");

const { pool } = require("./pool");

const categories = [
  {
    slug: "smartphones",
    name: "Smartphones",
  },
  {
    slug: "laptops",
    name: "Laptops",
  },
  {
    slug: "tablets",
    name: "Tablets",
  },
];

const products = [
  {
    id: 1,
    title: "iPhone 5s",
    description: "The iPhone 5s is a classic smartphone known for its compact design and advanced features during its release. While it's an older model, it still provides a reliable user experience.",
    price: 199.99,
    categorySlug: "smartphones",
    thumbnail: "https://cdn.dummyjson.com/product-images/smartphones/iphone-5s/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/smartphones/iphone-5s/1.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/iphone-5s/2.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/iphone-5s/3.webp",
    ],
    tags: ["Apple", "Smartphone", "Compact"],
    reviews: [
      {
        rating: 4,
        comment: "Solid classic phone, still works great for daily use.",
        date: "2026-05-02T12:00:00Z",
        reviewerName: "Michael Chen",
        reviewerEmail: "michael.chen@example.com",
      },
      {
        rating: 5,
        comment: "Great value for a backup phone.",
        date: "2026-06-11T10:00:00Z",
        reviewerName: "Priya Sharma",
        reviewerEmail: "priya.sharma@example.com",
      },
    ],
  },
  {
    id: 2,
    title: "iPhone 6",
    description: "The iPhone 6 is a stylish and capable smartphone with a larger display and improved performance. It introduced new features and design elements, making it a popular choice in its time.",
    price: 299.99,
    categorySlug: "smartphones",
    thumbnail: "https://cdn.dummyjson.com/product-images/smartphones/iphone-6/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/smartphones/iphone-6/1.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/iphone-6/2.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/iphone-6/3.webp",
    ],
    tags: ["Apple", "Smartphone"],
    reviews: [
      {
        rating: 4,
        comment: "Larger screen is nice, battery life is average.",
        date: "2026-04-18T09:30:00Z",
        reviewerName: "Daniel Kim",
        reviewerEmail: "daniel.kim@example.com",
      },
      {
        rating: 5,
        comment: "My favorite phone for the price.",
        date: "2026-05-29T14:00:00Z",
        reviewerName: "Aisha Malik",
        reviewerEmail: "aisha.malik@example.com",
      },
    ],
  },
  {
    id: 3,
    title: "iPhone 13 Pro",
    description: "The iPhone 13 Pro is a cutting-edge smartphone with a powerful camera system, high-performance chip, and stunning display. It offers advanced features for users who demand top-notch technology.",
    price: 1099.99,
    categorySlug: "smartphones",
    thumbnail: "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/1.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/2.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/3.webp",
    ],
    tags: ["Apple", "Smartphone", "Flagship"],
    reviews: [
      {
        rating: 5,
        comment: "Stunning camera and display, worth every penny.",
        date: "2026-03-08T11:00:00Z",
        reviewerName: "Emily Watson",
        reviewerEmail: "emily.watson@example.com",
      },
      {
        rating: 5,
        comment: "Battery lasts all day, performance is blazing fast.",
        date: "2026-04-22T16:30:00Z",
        reviewerName: "Omar Farouk",
        reviewerEmail: "omar.farouk@example.com",
      },
      {
        rating: 4,
        comment: "Great phone but quite heavy.",
        date: "2026-06-30T13:45:00Z",
        reviewerName: "Sofia Rossi",
        reviewerEmail: "sofia.rossi@example.com",
      },
    ],
  },
  {
    id: 4,
    title: "iPhone X",
    description: "The iPhone X is a flagship smartphone featuring a bezel-less OLED display, facial recognition technology (Face ID), and impressive performance. It represents a milestone in iPhone design and innovation.",
    price: 899.99,
    categorySlug: "smartphones",
    thumbnail: "https://cdn.dummyjson.com/product-images/smartphones/iphone-x/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/smartphones/iphone-x/1.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/iphone-x/2.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/iphone-x/3.webp",
    ],
    tags: ["Apple", "Smartphone", "OLED"],
    reviews: [
      {
        rating: 5,
        comment: "Face ID is amazing and the OLED screen is gorgeous.",
        date: "2026-02-14T10:15:00Z",
        reviewerName: "Lucas Meyer",
        reviewerEmail: "lucas.meyer@example.com",
      },
      {
        rating: 4,
        comment: "Beautiful design, still fast today.",
        date: "2026-05-05T17:00:00Z",
        reviewerName: "Hannah Lee",
        reviewerEmail: "hannah.lee@example.com",
      },
    ],
  },
  {
    id: 5,
    title: "Oppo A57",
    description: "The Oppo A57 is a mid-range smartphone known for its sleek design and capable features. It offers a balance of performance and affordability, making it a popular choice.",
    price: 249.99,
    categorySlug: "smartphones",
    thumbnail: "https://cdn.dummyjson.com/product-images/smartphones/oppo-a57/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/smartphones/oppo-a57/1.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/oppo-a57/2.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/oppo-a57/3.webp",
    ],
    tags: ["Oppo", "Smartphone", "Budget"],
    reviews: [
      {
        rating: 4,
        comment: "Sleek and affordable, good for the price.",
        date: "2026-03-19T08:45:00Z",
        reviewerName: "Ravi Patel",
        reviewerEmail: "ravi.patel@example.com",
      },
      {
        rating: 3,
        comment: "Nice design but the camera could be better.",
        date: "2026-06-02T15:20:00Z",
        reviewerName: "Tom Nguyen",
        reviewerEmail: "tom.nguyen@example.com",
      },
    ],
  },
  {
    id: 6,
    title: "Oppo F19 Pro Plus",
    description: "The Oppo F19 Pro Plus is a feature-rich smartphone with a focus on camera capabilities. It boasts advanced photography features and a powerful performance for a premium user experience.",
    price: 399.99,
    categorySlug: "smartphones",
    thumbnail: "https://cdn.dummyjson.com/product-images/smartphones/oppo-f19-pro-plus/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/smartphones/oppo-f19-pro-plus/1.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/oppo-f19-pro-plus/2.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/oppo-f19-pro-plus/3.webp",
    ],
    tags: ["Oppo", "Smartphone", "Camera"],
    reviews: [
      {
        rating: 5,
        comment: "Amazing camera for the price!",
        date: "2026-04-09T12:30:00Z",
        reviewerName: "Julia Fischer",
        reviewerEmail: "julia.fischer@example.com",
      },
      {
        rating: 4,
        comment: "Fast performance, great photos.",
        date: "2026-05-21T09:00:00Z",
        reviewerName: "Adam Nowak",
        reviewerEmail: "adam.nowak@example.com",
      },
    ],
  },
  {
    id: 7,
    title: "Oppo K1",
    description: "The Oppo K1 series offers a range of smartphones with various features and specifications. Known for their stylish design and reliable performance, the Oppo K1 series caters to diverse user preferences.",
    price: 299.99,
    categorySlug: "smartphones",
    thumbnail: "https://cdn.dummyjson.com/product-images/smartphones/oppo-k1/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/smartphones/oppo-k1/1.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/oppo-k1/2.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/oppo-k1/3.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/oppo-k1/4.webp",
    ],
    tags: ["Oppo", "Smartphone"],
    reviews: [
      {
        rating: 4,
        comment: "Stylish design, smooth for everyday use.",
        date: "2026-03-27T13:10:00Z",
        reviewerName: "Nina Petrova",
        reviewerEmail: "nina.petrova@example.com",
      },
      {
        rating: 3,
        comment: "Decent phone, average battery life.",
        date: "2026-06-15T11:40:00Z",
        reviewerName: "Chris Wilson",
        reviewerEmail: "chris.wilson@example.com",
      },
    ],
  },
  {
    id: 8,
    title: "Realme C35",
    description: "The Realme C35 is a budget-friendly smartphone with a focus on providing essential features for everyday use. It offers a reliable performance and user-friendly experience.",
    price: 149.99,
    categorySlug: "smartphones",
    thumbnail: "https://cdn.dummyjson.com/product-images/smartphones/realme-c35/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/smartphones/realme-c35/1.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/realme-c35/2.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/realme-c35/3.webp",
    ],
    tags: ["Realme", "Smartphone", "Budget"],
    reviews: [
      {
        rating: 4,
        comment: "Best budget phone I've used.",
        date: "2026-04-30T10:00:00Z",
        reviewerName: "Kevin Tran",
        reviewerEmail: "kevin.tran@example.com",
      },
      {
        rating: 3,
        comment: "Good for basic tasks, camera is basic too.",
        date: "2026-06-20T16:00:00Z",
        reviewerName: "Maria Garcia",
        reviewerEmail: "maria.garcia@example.com",
      },
    ],
  },
  {
    id: 9,
    title: "Realme X",
    description: "The Realme X is a mid-range smartphone known for its sleek design and impressive display. It offers a good balance of performance and camera capabilities for users seeking a quality device.",
    price: 299.99,
    categorySlug: "smartphones",
    thumbnail: "https://cdn.dummyjson.com/product-images/smartphones/realme-x/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/smartphones/realme-x/1.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/realme-x/2.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/realme-x/3.webp",
    ],
    tags: ["Realme", "Smartphone", "Display"],
    reviews: [
      {
        rating: 5,
        comment: "Impressive display and performance.",
        date: "2026-02-25T14:20:00Z",
        reviewerName: "Arjun Mehta",
        reviewerEmail: "arjun.mehta@example.com",
      },
      {
        rating: 4,
        comment: "Great value mid-range phone.",
        date: "2026-05-12T09:45:00Z",
        reviewerName: "Emma Brown",
        reviewerEmail: "emma.brown@example.com",
      },
    ],
  },
  {
    id: 10,
    title: "Realme XT",
    description: "The Realme XT is a feature-rich smartphone with a focus on camera technology. It comes equipped with advanced camera sensors, delivering high-quality photos and videos for photography enthusiasts.",
    price: 349.99,
    categorySlug: "smartphones",
    thumbnail: "https://cdn.dummyjson.com/product-images/smartphones/realme-xt/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/smartphones/realme-xt/1.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/realme-xt/2.webp",
      "https://cdn.dummyjson.com/product-images/smartphones/realme-xt/3.webp",
    ],
    tags: ["Realme", "Smartphone", "Camera"],
    reviews: [
      {
        rating: 5,
        comment: "The camera is incredible for this price.",
        date: "2026-03-11T12:00:00Z",
        reviewerName: "Diego Ramirez",
        reviewerEmail: "diego.ramirez@example.com",
      },
      {
        rating: 4,
        comment: "Great photos, love the design.",
        date: "2026-06-05T15:30:00Z",
        reviewerName: "Chloe Martin",
        reviewerEmail: "chloe.martin@example.com",
      },
    ],
  },
  {
    id: 11,
    title: "Apple MacBook Pro 14 Inch Space Grey",
    description: "The MacBook Pro 14 Inch in Space Grey is a powerful and sleek laptop, featuring Apple's M1 Pro chip for exceptional performance and a stunning Retina display.",
    price: 1999.99,
    categorySlug: "laptops",
    thumbnail: "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/1.webp",
      "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/2.webp",
      "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/3.webp",
    ],
    tags: ["Apple", "Laptop", "Pro"],
    reviews: [
      {
        rating: 5,
        comment: "Powerful and sleek, perfect for development.",
        date: "2026-01-28T10:30:00Z",
        reviewerName: "James Anderson",
        reviewerEmail: "james.anderson@example.com",
      },
      {
        rating: 5,
        comment: "The M1 Pro chip is a beast.",
        date: "2026-04-15T13:00:00Z",
        reviewerName: "Zara Ali",
        reviewerEmail: "zara.ali@example.com",
      },
    ],
  },
  {
    id: 12,
    title: "Asus Zenbook Pro Dual Screen Laptop",
    description: "The Asus Zenbook Pro Dual Screen Laptop is a high-performance device with dual screens, providing productivity and versatility for creative professionals.",
    price: 1799.99,
    categorySlug: "laptops",
    thumbnail: "https://cdn.dummyjson.com/product-images/laptops/asus-zenbook-pro-dual-screen-laptop/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/laptops/asus-zenbook-pro-dual-screen-laptop/1.webp",
      "https://cdn.dummyjson.com/product-images/laptops/asus-zenbook-pro-dual-screen-laptop/2.webp",
      "https://cdn.dummyjson.com/product-images/laptops/asus-zenbook-pro-dual-screen-laptop/3.webp",
    ],
    tags: ["Asus", "Laptop", "Dual Screen"],
    reviews: [
      {
        rating: 4,
        comment: "Dual screen is great for creative work.",
        date: "2026-03-03T09:15:00Z",
        reviewerName: "Benjamin Cohen",
        reviewerEmail: "benjamin.cohen@example.com",
      },
      {
        rating: 5,
        comment: "Incredibly versatile for multitasking.",
        date: "2026-05-26T17:30:00Z",
        reviewerName: "Sara Ahmed",
        reviewerEmail: "sara.ahmed@example.com",
      },
    ],
  },
  {
    id: 13,
    title: "Huawei Matebook X Pro",
    description: "The Huawei Matebook X Pro is a slim and stylish laptop with a high-resolution touchscreen display, offering a premium experience for users on the go.",
    price: 1399.99,
    categorySlug: "laptops",
    thumbnail: "https://cdn.dummyjson.com/product-images/laptops/huawei-matebook-x-pro/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/laptops/huawei-matebook-x-pro/1.webp",
      "https://cdn.dummyjson.com/product-images/laptops/huawei-matebook-x-pro/2.webp",
      "https://cdn.dummyjson.com/product-images/laptops/huawei-matebook-x-pro/3.webp",
    ],
    tags: ["Huawei", "Laptop", "Ultrabook"],
    reviews: [
      {
        rating: 5,
        comment: "Slim, light, and the screen is stunning.",
        date: "2026-02-19T11:00:00Z",
        reviewerName: "David Okafor",
        reviewerEmail: "david.okafor@example.com",
      },
      {
        rating: 4,
        comment: "Premium feel, great battery life.",
        date: "2026-06-01T14:45:00Z",
        reviewerName: "Laura Silva",
        reviewerEmail: "laura.silva@example.com",
      },
    ],
  },
  {
    id: 14,
    title: "Lenovo Yoga 920",
    description: "The Lenovo Yoga 920 is a 2-in-1 convertible laptop with a flexible hinge, allowing you to use it as a laptop or tablet, offering versatility and portability.",
    price: 1099.99,
    categorySlug: "laptops",
    thumbnail: "https://cdn.dummyjson.com/product-images/laptops/lenovo-yoga-920/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/laptops/lenovo-yoga-920/1.webp",
      "https://cdn.dummyjson.com/product-images/laptops/lenovo-yoga-920/2.webp",
      "https://cdn.dummyjson.com/product-images/laptops/lenovo-yoga-920/3.webp",
    ],
    tags: ["Lenovo", "Laptop", "Convertible"],
    reviews: [
      {
        rating: 5,
        comment: "Perfect 2-in-1 for work and media.",
        date: "2026-04-07T10:00:00Z",
        reviewerName: "Peter Schmidt",
        reviewerEmail: "peter.schmidt@example.com",
      },
      {
        rating: 4,
        comment: "Flexible hinge is handy, solid performance.",
        date: "2026-05-18T16:15:00Z",
        reviewerName: "Grace Johnson",
        reviewerEmail: "grace.johnson@example.com",
      },
    ],
  },
  {
    id: 15,
    title: "New DELL XPS 13 9300 Laptop",
    description: "The New DELL XPS 13 9300 Laptop is a compact and powerful device, featuring a virtually borderless InfinityEdge display and high-end performance for various tasks.",
    price: 1499.99,
    categorySlug: "laptops",
    thumbnail: "https://cdn.dummyjson.com/product-images/laptops/new-dell-xps-13-9300-laptop/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/laptops/new-dell-xps-13-9300-laptop/1.webp",
      "https://cdn.dummyjson.com/product-images/laptops/new-dell-xps-13-9300-laptop/2.webp",
      "https://cdn.dummyjson.com/product-images/laptops/new-dell-xps-13-9300-laptop/3.webp",
    ],
    tags: ["Dell", "Laptop", "Ultrabook"],
    reviews: [
      {
        rating: 5,
        comment: "Borderless display is gorgeous, super portable.",
        date: "2026-03-15T09:30:00Z",
        reviewerName: "Maya Rodriguez",
        reviewerEmail: "maya.rodriguez@example.com",
      },
      {
        rating: 5,
        comment: "Best compact laptop I've owned.",
        date: "2026-06-24T12:50:00Z",
        reviewerName: "Yusuf Karim",
        reviewerEmail: "yusuf.karim@example.com",
      },
    ],
  },
  {
    id: 16,
    title: "iPad Mini 2021 Starlight",
    description: "The iPad Mini 2021 in Starlight is a compact and powerful tablet from Apple. Featuring a stunning Retina display, powerful A-series chip, and a sleek design, it offers a premium tablet experience.",
    price: 499.99,
    categorySlug: "tablets",
    thumbnail: "https://cdn.dummyjson.com/product-images/tablets/ipad-mini-2021-starlight/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/tablets/ipad-mini-2021-starlight/1.webp",
      "https://cdn.dummyjson.com/product-images/tablets/ipad-mini-2021-starlight/2.webp",
      "https://cdn.dummyjson.com/product-images/tablets/ipad-mini-2021-starlight/3.webp",
      "https://cdn.dummyjson.com/product-images/tablets/ipad-mini-2021-starlight/4.webp",
    ],
    tags: ["Apple", "Tablet", "Portable"],
    reviews: [
      {
        rating: 5,
        comment: "Perfect size, fast and smooth.",
        date: "2026-02-08T10:20:00Z",
        reviewerName: "Isabella Costa",
        reviewerEmail: "isabella.costa@example.com",
      },
      {
        rating: 4,
        comment: "Great tablet for reading and media.",
        date: "2026-05-09T15:00:00Z",
        reviewerName: "Mark Thompson",
        reviewerEmail: "mark.thompson@example.com",
      },
    ],
  },
  {
    id: 17,
    title: "Samsung Galaxy Tab S8 Plus Grey",
    description: "The Samsung Galaxy Tab S8 Plus in Grey is a high-performance Android tablet by Samsung. With a large AMOLED display, powerful processor, and S Pen support, it's ideal for productivity and entertainment.",
    price: 599.99,
    categorySlug: "tablets",
    thumbnail: "https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-s8-plus-grey/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-s8-plus-grey/1.webp",
      "https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-s8-plus-grey/2.webp",
      "https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-s8-plus-grey/3.webp",
      "https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-s8-plus-grey/4.webp",
    ],
    tags: ["Samsung", "Tablet", "AMOLED"],
    reviews: [
      {
        rating: 5,
        comment: "Stunning AMOLED screen, S Pen support is great.",
        date: "2026-04-12T09:10:00Z",
        reviewerName: "Ahmed Hassan",
        reviewerEmail: "ahmed.hassan@example.com",
      },
      {
        rating: 5,
        comment: "Excellent for productivity and streaming.",
        date: "2026-06-17T18:00:00Z",
        reviewerName: "Natalie Wong",
        reviewerEmail: "natalie.wong@example.com",
      },
    ],
  },
  {
    id: 18,
    title: "Samsung Galaxy Tab White",
    description: "The Samsung Galaxy Tab in White is a sleek and versatile Android tablet. With a vibrant display, long-lasting battery, and a range of features, it offers a great user experience for various tasks.",
    price: 349.99,
    categorySlug: "tablets",
    thumbnail: "https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-white/thumbnail.webp",
    images: [
      "https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-white/1.webp",
      "https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-white/2.webp",
      "https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-white/3.webp",
      "https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-white/4.webp",
    ],
    tags: ["Samsung", "Tablet", "Budget"],
    reviews: [
      {
        rating: 4,
        comment: "Sleek and affordable tablet.",
        date: "2026-03-30T13:30:00Z",
        reviewerName: "Rajesh Kumar",
        reviewerEmail: "rajesh.kumar@example.com",
      },
      {
        rating: 3,
        comment: "Good value, screen could be brighter.",
        date: "2026-06-08T10:45:00Z",
        reviewerName: "Alice Green",
        reviewerEmail: "alice.green@example.com",
      },
    ],
  },
];

async function createSchema(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS categories (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL
    )
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      price NUMERIC(10, 2) NOT NULL,
      thumbnail TEXT NOT NULL,
      category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE
    )
  `);

  await client.query(`
    CREATE SEQUENCE IF NOT EXISTS products_id_seq;
    ALTER TABLE products ALTER COLUMN id SET DEFAULT nextval('products_id_seq');
    ALTER SEQUENCE products_id_seq OWNED BY products.id;
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS product_images (
      id SERIAL PRIMARY KEY,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      url TEXT NOT NULL,
      sort_order INTEGER NOT NULL
    )
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS product_tags (
      id SERIAL PRIMARY KEY,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      tag TEXT NOT NULL
    )
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS product_reviews (
      id SERIAL PRIMARY KEY,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      reviewer_name TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
      comment TEXT NOT NULL,
      date TIMESTAMPTZ NOT NULL,
      reviewer_email TEXT
    )
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS cart_items (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      UNIQUE (user_id, product_id)
    )
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'placed'
        CHECK (status IN ('placed', 'paid', 'shipped', 'delivered', 'cancelled')),
      total NUMERIC(10, 2) NOT NULL,
      shipping_address TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await client.query("ALTER TABLE orders ADD COLUMN IF NOT EXISTS full_name TEXT");
  await client.query("ALTER TABLE orders ADD COLUMN IF NOT EXISTS email TEXT");
  await client.query("ALTER TABLE orders ADD COLUMN IF NOT EXISTS phone TEXT");
  await client.query("ALTER TABLE orders ADD COLUMN IF NOT EXISTS address_line1 TEXT");
  await client.query("ALTER TABLE orders ADD COLUMN IF NOT EXISTS address_line2 TEXT");
  await client.query("ALTER TABLE orders ADD COLUMN IF NOT EXISTS city TEXT");
  await client.query("ALTER TABLE orders ADD COLUMN IF NOT EXISTS state TEXT");
  await client.query("ALTER TABLE orders ADD COLUMN IF NOT EXISTS postal_code TEXT");
  await client.query("ALTER TABLE orders ADD COLUMN IF NOT EXISTS country TEXT");
  await client.query("ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_method TEXT");

  await client.query(`
    CREATE TABLE IF NOT EXISTS order_items (
      id SERIAL PRIMARY KEY,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id),
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      unit_price NUMERIC(10, 2) NOT NULL
    )
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS wishlist_items (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, product_id)
    )
  `);

  await client.query("CREATE INDEX IF NOT EXISTS idx_products_category_id ON products (category_id)");
  await client.query("CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON product_images (product_id, sort_order)");
  await client.query("CREATE INDEX IF NOT EXISTS idx_product_tags_product_id ON product_tags (product_id)");
  await client.query("CREATE INDEX IF NOT EXISTS idx_product_reviews_product_id ON product_reviews (product_id)");
  await client.query("CREATE INDEX IF NOT EXISTS idx_cart_items_user_id ON cart_items (user_id)");
  await client.query("CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders (user_id)");
  await client.query("CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items (order_id)");
  await client.query("CREATE INDEX IF NOT EXISTS idx_wishlist_items_user_id ON wishlist_items (user_id)");
}

async function upsertCategory(client, category) {
  const result = await client.query(
    "INSERT INTO categories (slug, name) VALUES ($1, $2) ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name RETURNING id",
    [category.slug, category.name],
  );

  return result.rows[0].id;
}

async function upsertProduct(client, product, categoryId) {
  const result = await client.query(
    "INSERT INTO products (id, title, description, price, thumbnail, category_id) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, price = EXCLUDED.price, thumbnail = EXCLUDED.thumbnail, category_id = EXCLUDED.category_id RETURNING id",
    [
      product.id,
      product.title,
      product.description,
      product.price,
      product.thumbnail,
      categoryId,
    ],
  );

  return result.rows[0].id;
}

async function seedProductImages(client, productId, images) {
  await client.query("DELETE FROM product_images WHERE product_id = $1", [productId]);

  for (let index = 0; index < images.length; index += 1) {
    await client.query(
      "INSERT INTO product_images (product_id, url, sort_order) VALUES ($1, $2, $3)",
      [productId, images[index], index + 1],
    );
  }
}

async function seedProductTags(client, productId, tags) {
  await client.query("DELETE FROM product_tags WHERE product_id = $1", [productId]);

  for (const tag of tags) {
    await client.query(
      "INSERT INTO product_tags (product_id, tag) VALUES ($1, $2)",
      [productId, tag],
    );
  }
}

async function seedProductReviews(client, productId, reviews) {
  await client.query("DELETE FROM product_reviews WHERE product_id = $1", [productId]);

  for (const review of reviews) {
    await client.query(
      "INSERT INTO product_reviews (product_id, rating, comment, date, reviewer_name, reviewer_email) VALUES ($1, $2, $3, $4, $5, $6)",
      [
        productId,
        review.rating,
        review.comment,
        review.date,
        review.reviewerName,
        review.reviewerEmail,
      ],
    );
  }
}

async function seedAdminUser(client) {
  const name = process.env.ADMIN_NAME || "Admin";
  const email = (process.env.ADMIN_EMAIL || "admin@example.com").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "admin123";
  const passwordHash = await bcrypt.hash(password, 10);

  await client.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, 'admin')
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, role = 'admin'`,
    [name, email, passwordHash],
  );
}

async function populateDb() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    await createSchema(client);

    await seedAdminUser(client);

    await client.query(
      "TRUNCATE TABLE order_items, orders, cart_items, wishlist_items, product_reviews, product_tags, product_images, products, categories RESTART IDENTITY CASCADE",
    );

    const categoryIds = new Map();

    for (const category of categories) {
      const categoryId = await upsertCategory(client, category);
      categoryIds.set(category.slug, categoryId);
    }

    for (const product of products) {
      const categoryId = categoryIds.get(product.categorySlug);
      const productId = await upsertProduct(client, product, categoryId);

      await seedProductImages(client, productId, product.images);
      await seedProductTags(client, productId, product.tags);
      await seedProductReviews(client, productId, product.reviews);
    }

    await client.query(
      "SELECT setval(pg_get_serial_sequence('products', 'id'), COALESCE((SELECT MAX(id) FROM products), 1))",
    );

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

if (require.main === module) {
  populateDb()
    .then(async () => {
      await pool.end();
      process.exit(0);
    })
    .catch(async (error) => {
      console.error(error);
      await pool.end();
      process.exit(1);
    });
}

module.exports = {
  populateDb,
};
