# PocketBase Setup Guide

This guide will help you set up PocketBase for NovaStore.

## Quick Start

### Step 1: Start PocketBase

Run PocketBase in your terminal:
```bash
./pocketbase serve
```

Or use the included Windows executable:
```bash
pocketbase.exe serve
```

PocketBase will start at: http://127.0.0.1:8090

### Step 2: Create Collections

Open the PocketBase dashboard at http://127.0.0.1:8090/_/

#### Create "categories" Collection:
1. Click "Collections" → "Create new collection"
2. Name: `categories`
3. Type: Base collection
4. Add these fields:
   - `name` - Text (required)
   - `slug` - Text (required, unique)
   - `description` - Text (optional)

5. **IMPORTANT - Set API Rules** (before saving):
   - Scroll to "API Rules" section
   - **List Rule**: Enter `true`
   - **View Rule**: Enter `true`
   - Leave other rules empty/null

6. Click "Save"

#### Create "products" Collection:
1. Click "Collections" → "Create new collection"
2. Name: `products`
3. Type: Base collection
4. Add these fields:
   - `name` - Text (required)
   - `slug` - Text (required, unique)
   - `description` - Text (required)
   - `price` - Number (required)
   - `sale_price` - Number (optional)
   - `stock` - Number (required)
   - `category` - Relation → categories (select "categories" collection)
   - `images` - File (optional, max select: 5)
   - `featured` - Bool (optional)
   - `rating` - Number (optional)

5. **IMPORTANT - Set API Rules** (before saving):
   - Scroll to "API Rules" section
   - **List Rule**: Enter `true`
   - **View Rule**: Enter `true`
   - Leave other rules empty/null

6. Click "Save"

### Step 3: Verify Permissions

After creating both collections, verify the API Rules show `true` for both List and View rules. This allows your Next.js app to fetch data without authentication.

### Step 4: Add Sample Data (Optional)

You can either:
1. **Use the seed script** (run `npm run seed` after updating credentials in scripts/seed.mjs)
2. **Manually add data** via the PocketBase dashboard

### Troubleshooting

**403 Forbidden Error:**
- This means the collections don't have public read permissions
- Go to each collection and verify List Rule and View Rule are set to `true`

**Collection not found:**
- Make sure you created collections with exact names: `categories` and `products`
- Collection names are case-sensitive

## 3. Sample Products

The seed script creates these 20 products:

| # | Product | Category | Price | Featured |
|---|---------|----------|-------|----------|
| 1 | Premium Wireless Headphones | Electronics | $299.99 | ✓ |
| 2 | Smart Watch Pro | Electronics | $399.99 | ✓ |
| 3 | Designer Leather Bag | Fashion | $549.99 | ✓ |
| 4 | Minimalist Desk Lamp | Home & Living | $89.99 | |
| 5 | Running Shoes Elite | Sports | $179.99 | ✓ |
| 6 | Organic Face Serum | Beauty | $59.99 | |
| 7 | Bluetooth Speaker Mini | Electronics | $79.99 | ✓ |
| 8 | Cashmere Sweater | Fashion | $229.99 | |
| 9 | Yoga Mat Premium | Sports | $69.99 | |
| 10 | Ceramic Plant Pot Set | Home & Living | $45.99 | |
| 11 | Mechanical Keyboard RGB | Electronics | $159.99 | ✓ |
| 12 | Sunglasses Classic | Fashion | $149.99 | |
| 13 | Coffee Maker Deluxe | Home & Living | $199.99 | ✓ |
| 14 | Fitness Tracker Band | Sports | $99.99 | |
| 15 | Silk Scarf Elegant | Fashion | $89.99 | |
| 16 | Essential Oil Diffuser | Home & Living | $49.99 | |
| 17 | Gaming Mouse Pro | Electronics | $119.99 | ✓ |
| 18 | Wool Throw Blanket | Home & Living | $129.99 | |
| 19 | Protein Powder Vanilla | Sports | $54.99 | |
| 20 | Tablet Stand Adjustable | Home & Living | $39.99 | |

## 4. Troubleshooting

**Error: "Collection not found"**
- Make sure you created the collections in the PocketBase dashboard first
- Check collection names are exactly: `categories` and `products`

**Error: "PocketBase is not running"**
- Start PocketBase: `./pocketbase serve`
- Or use the included executable: `pocketbase.exe`

**Products not appearing on frontend**
- Ensure PocketBase is running at http://127.0.0.1:8090
- Check that collections have public read permissions enabled