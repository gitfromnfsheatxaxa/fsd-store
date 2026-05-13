/**
 * PocketBase Collections Creation Script
 * 
 * This script creates the categories and products collections with proper permissions
 * and seeds them with sample data.
 * 
 * Usage: npm run create-collections
 */

import PocketBase from 'pocketbase';

const PB_URL = 'http://127.0.0.1:8090';

// TODO: Update these with your admin credentials
const ADMIN_EMAIL = 'xadasad67@gmail.com';
const ADMIN_PASSWORD = 'Asadxad123';

// Categories data
const categoriesData = [
    { name: 'Electronics', slug: 'electronics', description: 'Latest gadgets and electronic devices' },
    { name: 'Fashion', slug: 'fashion', description: 'Trendy clothing and accessories' },
    { name: 'Home & Living', slug: 'home-living', description: 'Beautiful items for your home' },
    { name: 'Sports', slug: 'sports', description: 'Sports equipment and apparel' },
    { name: 'Beauty', slug: 'beauty', description: 'Cosmetics and personal care' },
];

// Products data
const productsData = [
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
];

const categoryMapping = [0, 0, 1, 2, 3, 4, 0, 1, 3, 2];

async function createCollections() {
    console.log('🌱 PocketBase Collections Setup\n');
    console.log('═'.repeat(50));

    const pb = new PocketBase(PB_URL);

    try {
        // Authenticate as admin
        console.log('\n🔐 Authenticating as admin...');
        await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASSWORD);
        console.log('   ✓ Authenticated successfully\n');

        // Delete existing collections if they exist (to start fresh)
        console.log('🗑️  Checking for existing collections...\n');
        
        try {
            await pb.collections.delete('products');
            console.log('   ✓ Deleted existing products collection');
        } catch (err) {
            console.log('   ℹ Products collection does not exist yet');
        }

        try {
            await pb.collections.delete('categories');
            console.log('   ✓ Deleted existing categories collection');
        } catch (err) {
            console.log('   ℹ Categories collection does not exist yet');
        }

        // Create categories collection (minimal schema first)
        console.log('\n📦 Creating categories collection...');
        try {
            const categoriesCollection = await pb.collections.create({
                name: 'categories',
                type: 'base',
                listRule: '',  // Empty means public
                viewRule: '',  // Empty means public
            });
            console.log('   ✓ Categories collection created\n');
            
            // Add fields using the fields API
            await pb.collections.update('categories', {
                fields: [
                    { name: 'name', type: 'text', required: true },
                    { name: 'slug', type: 'text', required: true, unique: true },
                    { name: 'description', type: 'text', required: false },
                ]
            });
            console.log('   ✓ Categories fields added\n');
        } catch (err) {
            console.log('   ⚠ Could not create categories:', err.message);
            throw err;
        }

        // Create products collection
        console.log('📦 Creating products collection...');
        try {
            await pb.collections.create({
                name: 'products',
                type: 'base',
                listRule: '',  // Empty means public
                viewRule: '',  // Empty means public
            });
            console.log('   ✓ Products collection created\n');
            
            // Add fields
            await pb.collections.update('products', {
                fields: [
                    { name: 'name', type: 'text', required: true },
                    { name: 'slug', type: 'text', required: true, unique: true },
                    { name: 'description', type: 'text', required: true },
                    { name: 'price', type: 'number', required: true },
                    { name: 'sale_price', type: 'number', required: false },
                    { name: 'stock', type: 'number', required: true },
                    { name: 'images', type: 'file', required: false, maxSelect: 5 },
                    { name: 'featured', type: 'bool', required: false },
                    { name: 'rating', type: 'number', required: false },
                ]
            });
            console.log('   ✓ Products fields added\n');
        } catch (err) {
            console.log('   ⚠ Could not create products:', err.message);
            throw err;
        }

        // Get category IDs
        const categories = await pb.collection('categories').getFullList({
            sort: 'created',
        });
        const categoryMap = {};
        categories.forEach(cat => {
            categoryMap[cat.slug] = cat.id;
        });

        // Create categories
        console.log('➕ Creating category records...\n');
        for (const cat of categoriesData) {
            await pb.collection('categories').create(cat);
            console.log(`   ✓ Created: ${cat.name}`);
        }

        // Create products
        console.log('\n➕ Creating product records...\n');
        for (let i = 0; i < productsData.length; i++) {
            const product = productsData[i];
            const categorySlug = Object.keys(categoryMap)[categoryMapping[i] % Object.keys(categoryMap).length];
            
            await pb.collection('products').create({
                ...product,
                category: categoryMap[categorySlug] || null,
            });
            console.log(`   ✓ Created: ${product.name}`);
        }

        console.log('\n' + '═'.repeat(50));
        console.log('\n✅ Setup complete!\n');
        console.log('📊 Created:');
        console.log(`   • ${categoriesData.length} categories`);
        console.log(`   • ${productsData.length} products`);
        console.log('\n🔓 Both collections have public read access enabled.');
        console.log('🔄 Please restart your Next.js dev server.\n');

    } catch (error) {
        console.error('\n❌ Error setting up collections!');
        console.error('   Error:', error.message);
        console.log('\nPlease ensure:');
        console.log('1. PocketBase is running at http://127.0.0.1:8090');
        console.log('2. Admin credentials are correct in this script');
    }
}

// Run the setup
createCollections();