-- Insert test product
INSERT INTO products (name, slug, description, price, category, collection, stock) 
VALUES ('Test Product', 'test-product', 'Testing Latest Drop', 1999, 'T-Shirts', ARRAY['Latest Drop', 'New In'], 100) 
RETURNING id, name, collection;

-- Insert an image for the product
INSERT INTO product_images (product_id, image_url, is_primary, order_index) 
VALUES (currval('products_id_seq'), '/products/product1.jpg', true, 0);
