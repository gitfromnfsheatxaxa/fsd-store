const PocketBase = require('pocketbase').default;
const fs = require('fs');
const path = require('path');

// Initialize PocketBase client
const pb = new PocketBase('http://127.0.0.1:8090');

// Categories data
const categories = [
    { name: 'Electronics', slug: 'electronics', description: 'Latest gadgets and electronic devices' },
    { name: 'Fashion', slug: 'fashion', description: 'Trendy clothing and accessories' },
    { name: 'Home & Living', slug: 'home-living', description: 'Beautiful items for your home' },
    { name: 'Sports', slug: 'sports', description: 'Sports equipment and apparel' },
    { name: 'Beauty', slug: 'beauty', description: 'Cosmetics and personal care' },
];

// Products data (20 products)
const products = [
    {
        name: 'Premium Wireless Headphones',
        slug: 'premium-wireless-headphones',
        description: 'High-quality wireless headphones with noise cancellation and 30-hour battery life.',
        price: 299.99,
        sale_price: 249.99,
        stock: 50,
        featured: true,
        rating: 4.8,
        images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800'],
    },
    {
        name: 'Smart Watch Pro',
        slug: 'smart-watch-pro',
        description: 'Advanced smartwatch with health monitoring, GPS, and water resistance.',
        price: 399.99,
        sale_price: null,
        stock: 30,
        featured: true,
        rating: 4.7,
        images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800'],
    },
    {
        name: 'Designer Leather Bag',
        slug: 'designer-leather-bag',
        description: 'Handcrafted leather bag with premium quality and elegant design.',
        price: 549.99,
        sale_price: 449.99,
        stock: 20,
        featured: true,
        rating: 4.9,
        images: ['https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800'],
    },
    {
        name: 'Minimalist Desk Lamp',
        slug: 'minimalist-desk-lamp',
        description: 'Modern LED desk lamp with adjustable brightness and color temperature.',
        price: 89.99,
        sale_price: null,
        stock: 100,
        featured: false,
        rating: 4.5,
        images: ['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800'],
    },
    {
        name: 'Running Shoes Elite',
        slug: 'running-shoes-elite',
        description: 'Professional running shoes with advanced cushioning and breathable mesh.',
        price: 179.99,
        sale_price: 149.99,
        stock: 75,
        featured: true,
        rating: 4.6,
        images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800'],
    },
    {
        name: 'Organic Face Serum',
        slug: 'organic-face-serum',
        description: 'Natural face serum with vitamin C for glowing and healthy skin.',
        price: 59.99,
        sale_price: null,
        stock: 150,
        featured: false,
        rating: 4.7,
        images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800'],
    },
    {
        name: 'Bluetooth Speaker Mini',
        slug: 'bluetooth-speaker-mini',
        description: 'Portable Bluetooth speaker with 360-degree sound and waterproof design.',
        price: 79.99,
        sale_price: 59.99,
        stock: 200,
        featured: true,
        rating: 4.4,
        images: ['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800'],
    },
    {
        name: 'Cashmere Sweater',
        slug: 'cashmere-sweater',
        description: 'Luxuriously soft cashmere sweater perfect for cold weather.',
        price: 229.99,
        sale_price: null,
        stock: 40,
        featured: false,
        rating: 4.8,
        images: ['https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800'],
    },
    {
        name: 'Yoga Mat Premium',
        slug: 'yoga-mat-premium',
        description: 'Extra thick yoga mat with non-slip surface and carrying strap.',
        price: 69.99,
        sale_price: 49.99,
        stock: 120,
        featured: false,
        rating: 4.5,
        images: ['https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800'],
    },
    {
        name: 'Ceramic Plant Pot Set',
        slug: 'ceramic-plant-pot-set',
        description: 'Set of 3 minimalist ceramic plant pots with drainage holes.',
        price: 45.99,
        sale_price: null,
        stock: 80,
        featured: false,
        rating: 4.6,
        images: ['https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=800'],
    },
    {
        name: 'Mechanical Keyboard RGB',
        slug: 'mechanical-keyboard-rgb',
        description: 'Premium mechanical keyboard with customizable RGB lighting and tactile switches.',
        price: 159.99,
        sale_price: 129.99,
        stock: 60,
        featured: true,
        rating: 4.7,
        images: ['https://images.unsplash.com/photo-1595225476474-87563907a212?w=800'],
    },
    {
        name: 'Sunglasses Classic',
        slug: 'sunglasses-classic',
        description: 'Timeless sunglasses with UV protection and polarized lenses.',
        price: 149.99,
        sale_price: null,
        stock: 90,
        featured: false,
        rating: 4.5,
        images: ['https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800'],
    },
    {
        name: 'Coffee Maker Deluxe',
        slug: 'coffee-maker-deluxe',
        description: 'Programmable coffee maker with built-in grinder and thermal carafe.',
        price: 199.99,
        sale_price: 169.99,
        stock: 35,
        featured: true,
        rating: 4.6,
        images: ['https://images.unsplash.com/photo-1517080315816-532c651a96c8?w=800'],
    },
    {
        name: 'Fitness Tracker Band',
        slug: 'fitness-tracker-band',
        description: 'Lightweight fitness tracker with heart rate monitor and sleep tracking.',
        price: 99.99,
        sale_price: 79.99,
        stock: 150,
        featured: false,
        rating: 4.3,
        images: ['https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=800'],
    },
    {
        name: 'Silk Scarf Elegant',
        slug: 'silk-scarf-elegant',
        description: '100% pure silk scarf with beautiful hand-printed patterns.',
        price: 89.99,
        sale_price: null,
        stock: 55,
        featured: false,
        rating: 4.8,
        images: ['https://images.unsplash.com/photo-1584030373081-f37b7bb4fa8e?w=800'],
    },
    {
        name: 'Essential Oil Diffuser',
        slug: 'essential-oil-diffuser',
        description: 'Ultrasonic aromatherapy diffuser with LED lights and auto shut-off.',
        price: 49.99,
        sale_price: 39.99,
        stock: 180,
        featured: false,
        rating: 4.4,
        images: ['https://images.unsplash.com/photo-1602928321679-560bb453f190?w=800'],
    },
    {
        name: 'Gaming Mouse Pro',
        slug: 'gaming-mouse-pro',
        description: 'High-precision gaming mouse with programmable buttons and RGB lighting.',
        price: 119.99,
        sale_price: null,
        stock: 70,
        featured: true,
        rating: 4.7,
        images: ['https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800'],
    },
    {
        name: 'Wool Throw Blanket',
        slug: 'wool-throw-blanket',
        description: 'Cozy wool throw blanket perfect for couch or bed.',
        price: 129.99,
        sale_price: 99.99,
        stock: 45,
        featured: false,
        rating: 4.6,
        images: ['https://images.unsplash.com/photo-1580587771525-78b9dba3b91d?w=800'],
    },
    {
        name: 'Protein Powder Vanilla',
        slug: 'protein-powder-vanilla',
        description: 'Whey protein isolate with 25g protein per serving, vanilla flavor.',
        price: 54.99,
        sale_price: null,
        stock: 200,
        featured: false,
        rating: 4.5,
        images: ['https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?w=800'],
    },
    {
        name: 'Tablet Stand Adjustable',
        slug: 'tablet-stand-adjustable',
        description: 'Aluminum tablet stand with multiple viewing angles and foldable design.',
        price: 39.99,
        sale_price: 29.99,
        stock: 250,
        featured: false,
        rating: 4.4,
        images: ['https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800'],
    },
];

// Category to product mapping
const categoryMapping = {
    1: [1, 2, 7, 11, 14, 17], // Electronics
    2: [3, 8, 12, 15], // Fashion
    3: [4, 10, 13, 16, 18, 20], // Home & Living
    4: [5, 9, 19], // Sports
    5: [6], // Beauty
};

async function setupCollections() {
    console.log('Setting up collections...');

    // Create categories collection if not exists
    try {
        const categoriesCollection = await pb.admins.authWithPassword('admin@example.com', 'admin123');
        console.log('Logged in as admin');
    } catch (error) {
        console.log('Admin login failed, you may need to create admin first');
    }

    // Check if collections exist, if not create them
    const collections = await pb.collections.getList(1, 100);
    const collectionNames = collections.items.map(c => c.name);

    const collectionsToCreate = [
        {
            name: 'categories',
            type: 'base',
            fields: [
                { name: 'name', type: 'text', required: true },
                { name: 'slug', type: 'text', required: true, unique: true },
                { name: 'description', type: 'text', required: false },
                { name: 'image', type: 'file', required: false },
            ],
        },
        {
            name: 'products',
            type: 'base',
            fields: [
                { name: 'name', type: 'text', required: true },
                { name: 'slug', type: 'text', required: true, unique: true },
                { name: 'description', type: 'text', required: true },
                { name: 'price', type: 'number', required: true },
                { name: 'sale_price', type: 'number', required: false },
                { name: 'stock', type: 'number', required: true },
                { name: 'category', type: 'relation', required: false, relationCollection: 'categories' },
                { name: 'images', type: 'file', required: false, maxSelect: 5 },
                { name: 'featured', type: 'bool', required: false, defaultValue: false },
                { name: 'rating', type: 'number', required: false },
            ],
        },
        {
            name: 'reviews',
            type: 'base',
            fields: [
                { name: 'product', type: 'relation', required: true, relationCollection: 'products' },
                { name: 'user', type: 'relation', required: true, relationCollection: '_users' },
                { name: 'rating', type: 'number', required: true },
                { name: 'comment', type: 'text', required: false },
            ],
        },
        {
            name: 'wishlist',
            type: 'base',
            fields: [
                { name: 'user', type: 'relation', required: true, relationCollection: '_users' },
                { name: 'product', type: 'relation', required: true, relationCollection: 'products' },
            ],
        },
    ];

    for (const coll of collectionsToCreate) {
        if (!collectionNames.includes(coll.name)) {
            console.log(`Creating collection: ${coll.name}`);
            // Note: Collection creation via API requires admin access
            // This is a placeholder - you may need to create collections manually via dashboard
        } else {
            console.log(`Collection ${coll.name} already exists`);
        }
    }
}

async function seedData() {
    console.log('Starting seed process...');

    try {
        // Note: You need to run this script after manually creating the collections in PocketBase dashboard
        // Or authenticate as admin first
        
        console.log('\n=== SEED DATA INSTRUCTIONS ===');
        console.log('1. Open PocketBase Dashboard at http://127.0.0.1:8090/_/');
        console.log('2. Create the collections manually using the schema above');
        console.log('3. Run this script again to seed the data');
        console.log('\n=== COLLECTIONS TO CREATE ===');
        console.log('- categories (name, slug, description, image)');
        console.log('- products (name, slug, description, price, sale_price, stock, category, images, featured, rating)');
        console.log('- reviews (product, user, rating, comment)');
        console.log('- wishlist (user, product)');
        
        // Save product data to file for reference
        fs.writeFileSync(
            path.join(__dirname, 'product-data.json'),
            JSON.stringify(products, null, 2)
        );
        console.log('\nProduct data saved to product-data.json');

    } catch (error) {
        console.error('Error seeding data:', error.message);
    }
}

// Run the seed function
seedData();

module.exports = { categories, products, categoryMapping };