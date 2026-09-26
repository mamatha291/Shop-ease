-- ============================================================
-- SalesSavvy sample seed data
-- Run this AFTER the app has started once (so Hibernate has
-- created the tables) or after running SalesSavvyDB.txt manually.
--
-- Usage:
--   mysql -u root -p marketto < seed-data.sql
-- ============================================================

USE marketto;

-- ---------- Categories (matches Frontend/src/CategoryNavigation.jsx) ----------
INSERT INTO categories (category_name) VALUES
  ('Shirts'),
  ('Pants'),
  ('Accessories'),
  ('Mobiles'),
  ('Mobile Accessories')
ON DUPLICATE KEY UPDATE category_name = category_name;

-- ---------- Products ----------
-- Shirts
INSERT INTO products (name, description, price, stock, category_id)
SELECT 'Classic White Shirt', 'Premium cotton formal shirt, wrinkle-resistant.', 899.00, 50, category_id FROM categories WHERE category_name='Shirts';
INSERT INTO products (name, description, price, stock, category_id)
SELECT 'Blue Checkered Shirt', 'Casual slim-fit checkered shirt for everyday wear.', 749.00, 40, category_id FROM categories WHERE category_name='Shirts';
INSERT INTO products (name, description, price, stock, category_id)
SELECT 'Black Denim Shirt', 'Rugged denim shirt, perfect for a casual look.', 1199.00, 25, category_id FROM categories WHERE category_name='Shirts';

-- Pants
INSERT INTO products (name, description, price, stock, category_id)
SELECT 'Slim Fit Chinos', 'Comfortable stretch-fit chinos in khaki.', 1099.00, 35, category_id FROM categories WHERE category_name='Pants';
INSERT INTO products (name, description, price, stock, category_id)
SELECT 'Classic Blue Jeans', 'Durable straight-fit denim jeans.', 1499.00, 45, category_id FROM categories WHERE category_name='Pants';
INSERT INTO products (name, description, price, stock, category_id)
SELECT 'Formal Grey Trousers', 'Tailored fit trousers for office wear.', 1299.00, 30, category_id FROM categories WHERE category_name='Pants';

-- Accessories
INSERT INTO products (name, description, price, stock, category_id)
SELECT 'Leather Wrist Watch', 'Analog wristwatch with genuine leather strap.', 2499.00, 20, category_id FROM categories WHERE category_name='Accessories';
INSERT INTO products (name, description, price, stock, category_id)
SELECT 'Aviator Sunglasses', 'UV-protected classic aviator sunglasses.', 899.00, 60, category_id FROM categories WHERE category_name='Accessories';
INSERT INTO products (name, description, price, stock, category_id)
SELECT 'Genuine Leather Wallet', 'Slim bi-fold leather wallet with card slots.', 599.00, 70, category_id FROM categories WHERE category_name='Accessories';

-- Mobiles
INSERT INTO products (name, description, price, stock, category_id)
SELECT 'Galaxy Nova X12', '6.5" AMOLED display, 128GB storage, 5G ready.', 24999.00, 15, category_id FROM categories WHERE category_name='Mobiles';
INSERT INTO products (name, description, price, stock, category_id)
SELECT 'Pixel Edge 9', 'Flagship camera phone with 256GB storage.', 54999.00, 10, category_id FROM categories WHERE category_name='Mobiles';
INSERT INTO products (name, description, price, stock, category_id)
SELECT 'Infinity Lite 5G', 'Budget-friendly 5G smartphone, 64GB storage.', 12999.00, 25, category_id FROM categories WHERE category_name='Mobiles';

-- Mobile Accessories
INSERT INTO products (name, description, price, stock, category_id)
SELECT 'Fast Charging Cable (Type-C)', '1m braided USB-C cable, 65W fast charging.', 299.00, 100, category_id FROM categories WHERE category_name='Mobile Accessories';
INSERT INTO products (name, description, price, stock, category_id)
SELECT 'Wireless Earbuds Pro', 'Bluetooth 5.3 earbuds with noise cancellation.', 1999.00, 40, category_id FROM categories WHERE category_name='Mobile Accessories';
INSERT INTO products (name, description, price, stock, category_id)
SELECT '20000mAh Power Bank', 'Dual-port fast-charging portable power bank.', 1499.00, 35, category_id FROM categories WHERE category_name='Mobile Accessories';

-- ---------- Product Images (sample stock photos, safe to use for demos) ----------
INSERT INTO productimages (product_id, image_url)
SELECT product_id, 'https://picsum.photos/seed/whiteshirt/500/500' FROM products WHERE name='Classic White Shirt';
INSERT INTO productimages (product_id, image_url)
SELECT product_id, 'https://picsum.photos/seed/checkeredshirt/500/500' FROM products WHERE name='Blue Checkered Shirt';
INSERT INTO productimages (product_id, image_url)
SELECT product_id, 'https://picsum.photos/seed/denimshirt/500/500' FROM products WHERE name='Black Denim Shirt';

INSERT INTO productimages (product_id, image_url)
SELECT product_id, 'https://picsum.photos/seed/chinos/500/500' FROM products WHERE name='Slim Fit Chinos';
INSERT INTO productimages (product_id, image_url)
SELECT product_id, 'https://picsum.photos/seed/bluejeans/500/500' FROM products WHERE name='Classic Blue Jeans';
INSERT INTO productimages (product_id, image_url)
SELECT product_id, 'https://picsum.photos/seed/greytrousers/500/500' FROM products WHERE name='Formal Grey Trousers';

INSERT INTO productimages (product_id, image_url)
SELECT product_id, 'https://picsum.photos/seed/wristwatch/500/500' FROM products WHERE name='Leather Wrist Watch';
INSERT INTO productimages (product_id, image_url)
SELECT product_id, 'https://picsum.photos/seed/sunglasses/500/500' FROM products WHERE name='Aviator Sunglasses';
INSERT INTO productimages (product_id, image_url)
SELECT product_id, 'https://picsum.photos/seed/walletleather/500/500' FROM products WHERE name='Genuine Leather Wallet';

INSERT INTO productimages (product_id, image_url)
SELECT product_id, 'https://picsum.photos/seed/galaxynova/500/500' FROM products WHERE name='Galaxy Nova X12';
INSERT INTO productimages (product_id, image_url)
SELECT product_id, 'https://picsum.photos/seed/pixeledge/500/500' FROM products WHERE name='Pixel Edge 9';
INSERT INTO productimages (product_id, image_url)
SELECT product_id, 'https://picsum.photos/seed/infinitylite/500/500' FROM products WHERE name='Infinity Lite 5G';

INSERT INTO productimages (product_id, image_url)
SELECT product_id, 'https://picsum.photos/seed/typeccable/500/500' FROM products WHERE name='Fast Charging Cable (Type-C)';
INSERT INTO productimages (product_id, image_url)
SELECT product_id, 'https://picsum.photos/seed/earbudspro/500/500' FROM products WHERE name='Wireless Earbuds Pro';
INSERT INTO productimages (product_id, image_url)
SELECT product_id, 'https://picsum.photos/seed/powerbank/500/500' FROM products WHERE name='20000mAh Power Bank';
