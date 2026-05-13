/**
 * PocketBase Permissions Setup Script
 * 
 * This script automatically sets up public read permissions for categories and products collections.
 * 
 * Usage: npm run setup-permissions
 */

import PocketBase from 'pocketbase';

const PB_URL = 'http://127.0.0.1:8090';

// TODO: Update these with your admin credentials
const ADMIN_EMAIL = 'xadasad67@gmail.com';
const ADMIN_PASSWORD = 'Asadxad123';

async function setupPermissions() {
    console.log('🔧 PocketBase Permissions Setup\n');
    console.log('═'.repeat(50));

    const pb = new PocketBase(PB_URL);

    try {
        // Authenticate as admin
        console.log('\n🔐 Authenticating as admin...');
        await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASSWORD);
        console.log('   ✓ Authenticated successfully\n');

        // Get existing collections
        console.log('📦 Fetching collections...\n');
        
        let categoriesCollection;
        let productsCollection;
        
        try {
            categoriesCollection = await pb.collections.getOne('categories');
            console.log('   ✓ Found categories collection');
        } catch (err) {
            console.log('   ✗ Categories collection not found!');
            console.log('   Please create it via the PocketBase dashboard first.');
            return;
        }

        try {
            productsCollection = await pb.collections.getOne('products');
            console.log('   ✓ Found products collection');
        } catch (err) {
            console.log('   ✗ Products collection not found!');
            console.log('   Please create it via the PocketBase dashboard first.');
            return;
        }

        // Prepare update data with proper field preservation
        console.log('\n🔓 Setting public read permissions...\n');
        
        const categoriesUpdate = {
            listRule: '',
            viewRule: '',
        };

        const productsUpdate = {
            listRule: '',
            viewRule: '',
        };

        // Update using the PocketBase SDK directly
        try {
            await pb.collections.update('categories', categoriesUpdate);
            console.log('   ✓ Categories permissions updated (public read enabled)');
        } catch (err) {
            console.log('   ⚠ Could not update categories:', err.message);
        }

        try {
            await pb.collections.update('products', productsUpdate);
            console.log('   ✓ Products permissions updated (public read enabled)');
        } catch (err) {
            console.log('   ⚠ Could not update products:', err.message);
        }

        console.log('\n' + '═'.repeat(50));
        console.log('\n✅ Setup complete!\n');
        console.log('🔄 Please restart your Next.js dev server.\n');
        console.log('The collections now allow public read access.\n');

    } catch (error) {
        console.error('\n❌ Admin authentication failed!');
        console.error('   Error:', error.message);
        console.log('\nPlease update the admin credentials in this script:');
        console.log('   ADMIN_EMAIL = "your-admin-email@example.com"');
        console.log('   ADMIN_PASSWORD = "your-admin-password"');
        console.log('\nYou can find/reset admin credentials in PocketBase dashboard.');
    }
}

// Run the setup
setupPermissions();
