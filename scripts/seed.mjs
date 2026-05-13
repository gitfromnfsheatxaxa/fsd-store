/**
 * PocketBase Seed Script
 * 
 * This script seeds the PocketBase database with categories and products.
 * 
 * Usage:
 * 1. Make sure PocketBase is running at http://127.0.0.1:8090
 * 2. Create the collections manually via the dashboard first
 * 3. Update the ADMIN_EMAIL and ADMIN_PASSWORD below with your admin credentials
 * 4. Run: node scripts/seed.mjs
 */

import PocketBase from 'pocketbase';

const PB_URL = 'http://127.0.0.1:8090';

// TODO: Update these with your admin credentials
const ADMIN_EMAIL = 'xadasad67@gmail.com';
const ADMIN_PASSWORD = 'Asadxad123';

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

// Category mapping (product index -> category index)
const productCategoryMap = [
    0, 0, 1, 2, 3, 4, 0, 1, 3, 2, 0, 1, 2, 3, 1, 2, 0, 2, 3, 2
];

async function seed() {
    console.log('🌱 Starting PocketBase seed...\n');

    const pb = new PocketBase(PB_URL);

    try {
        // Authenticate as admin
        console.log('🔐 Authenticating as admin...');
        await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASSWORD);
        console.log('   ✓ Authenticated successfully\n');
    } catch (error) {
        console.error('\n❌ Admin authentication failed!');
        console.error('   Error:', error.message);
        console.log('\nPlease update the admin credentials in scripts/seed.mjs:');
        console.log('   ADMIN_EMAIL = "your-admin-email@example.com"');
        console.log('   ADMIN_PASSWORD = "your-admin-password"');
        console.log('\nYou can find or reset your admin credentials in the PocketBase dashboard.');
        return;
    }

    try {
        // Fetch existing categories
        console.log('📦 Fetching categories...');
        const categoriesResponse = await pb.collection('categories').getFullList({
            sort: 'created',
        });
        
        const categoryMap = {};
        categoriesResponse.forEach(cat => {
            categoryMap[cat.slug] = cat.id;
        });

        console.log(`   Found ${categoriesResponse.length} categories\n`);

        // If no categories exist, create them
        if (categoriesResponse.length === 0) {
            console.log('➕ Creating categories...');
            for (const cat of categories) {
                try {
                    const created = await pb.collection('categories').create(cat);
                    categoryMap[created.slug] = created.id;
                    console.log(`   ✓ Created: ${cat.name}`);
                } catch (error) {
                    console.error(`   ✗ Failed to create ${cat.name}:`, error.message);
                }
            }
            console.log('');
        }

        // Fetch existing products
        console.log('📦 Fetching products...');
        const productsResponse = await pb.collection('products').getFullList({
            sort: 'created',
        });
        
        const existingSlugs = new Set(productsResponse.map(p => p.slug));
        console.log(`   Found ${productsResponse.length} existing products\n`);

        // Create products
        console.log('➕ Creating products...');
        let createdCount = 0;
        let skippedCount = 0;

        for (const product of products) {
            if (existingSlugs.has(product.slug)) {
                skippedCount++;
                continue;
            }

            const productData = {
                ...product,
                category: categoryMap[Object.keys(categoryMap)[productCategoryMap[products.indexOf(product)]]] || null,
            };

            try {
                await pb.collection('products').create(productData);
                createdCount++;
                console.log(`   ✓ Created: ${product.name}`);
            } catch (error) {
                console.error(`   ✗ Failed to create ${product.name}:`, error.message);
            }
        }

        console.log(`\n✅ Seed complete!`);
        console.log(`   Created: ${createdCount} products`);
        console.log(`   Skipped: ${skippedCount} products (already exist)`);

    } catch (error) {
        console.error('\n❌ Error seeding data:', error.message);
        console.log('\nMake sure:');
        console.log('1. PocketBase is running at http://127.0.0.1:8090');
        console.log('2. Collections "categories" and "products" exist');
    }
}

// Run the seed
seed();

export { categories, products };