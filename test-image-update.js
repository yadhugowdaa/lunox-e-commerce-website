// Test script to verify product image update
const axios = require('axios');

async function testImageUpdate() {
    try {
        // First, get the product to see current images
        console.log('1. Fetching bird product...');
        const getResponse = await axios.get('http://localhost:4000/api/public/products');
        const birdProduct = getResponse.data.data.find(p => p.name === 'bird');

        console.log('Current bird product:');
        console.log('ID:', birdProduct.id);
        console.log('Images:', JSON.stringify(birdProduct.images, null, 2));

        // Now try to update with a test image
        console.log('\n2. Getting auth token...');
        const loginResponse = await axios.post('http://localhost:4000/api/auth/login', {
            email: 'admin@example.com',
            password: 'admin123'
        });

        const token = loginResponse.data.token;
        console.log('Got token:', token.substring(0, 20) + '...');

        // Update the product with new images
        console.log('\n3. Updating bird product with new test image...');
        const updateData = {
            name: birdProduct.name,
            slug: birdProduct.slug,
            price: birdProduct.price,
            category: birdProduct.category,
            collection: birdProduct.collection,
            stock: birdProduct.stock,
            is_active: birdProduct.is_active,
            images: [
                { image_url: '/products/test-image-new.jpg', is_primary: true, display_order: 0 }
            ]
        };

        const updateResponse = await axios.put(
            `http://localhost:4000/api/admin/products/${birdProduct.id}`,
            updateData,
            {
                headers: { Authorization: `Bearer ${token}` }
            }
        );

        console.log('Update response:', updateResponse.data);

        // Verify the update
        console.log('\n4. Fetching product again to verify...');
        const verifyResponse = await axios.get('http://localhost:4000/api/public/products');
        const updatedBird = verifyResponse.data.data.find(p => p.name === 'bird');

        console.log('Updated bird product images:', JSON.stringify(updatedBird.images, null, 2));

        if (updatedBird.images[0]?.image_url === '/products/test-image-new.jpg') {
            console.log('\n✅ SUCCESS! Image update is working!');
        } else {
            console.log('\n❌ FAILED! Image did not update.');
        }

    } catch (error) {
        console.error('Error during test:', error.response?.data || error.message);
    }
}

testImageUpdate();
