// Direct test of product update API
const axios = require('axios');

async function testProductUpdate() {
    try {
        // Step 1: Login as admin
        console.log('1. Logging in as admin...');
        const loginRes = await axios.post('http://localhost:4000/api/auth/login', {
            email: 'admin@admin.com',
            password: 'admin123'
        });

        if (!loginRes.data.token) {
            console.log('Login failed. Creating admin user first...');
            // Try to register admin
            await axios.post('http://localhost:4000/api/auth/register', {
                email: 'admin@admin.com',
                password: 'admin123',
                first_name: 'Admin',
                last_name: 'User',
                role: 'admin'
            });

            // Login again
            const retryLogin = await axios.post('http://localhost:4000/api/auth/login', {
                email: 'admin@admin.com',
                password: 'admin123'
            });

            if (!retryLogin.data.token) {
                throw new Error('Could not get admin token');
            }

            token = retryLogin.data.token;
        } else {
            var token = loginRes.data.token;
        }

        console.log('✅ Logged in successfully');

        // Step 2: Update bird product (ID 22) with 2 images
        console.log('\n2. Updating bird product with 2 images...');

        const updateData = {
            name: 'bird',
            slug: 'bird',
            description: 'Test bird product',
            price: 3000,
            category: 'T-Shirts',
            collection: ['New In', 'Latest Drop'],
            stock: 100,
            is_active: true,
            images: [
                { image_url: '/products/bird-image-1.jpg', is_primary: true, display_order: 0 },
                { image_url: '/products/bird-image-2.jpg', is_primary: false, display_order: 1 }
            ]
        };

        console.log('Sending update data:', JSON.stringify(updateData, null, 2));

        const updateRes = await axios.put(
            'http://localhost:4000/api/admin/products/22',
            updateData,
            {
                headers: { Authorization: `Bearer ${token}` }
            }
        );

        console.log('\n✅ Update response:', updateRes.data);

        // Step 3: Verify the update worked
        console.log('\n3. Verifying images in database...');

        await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second

        const verifyRes = await axios.get('http://localhost:4000/api/public/products');
        const birdProduct = verifyRes.data.data.find(p => p.id === 22);

        console.log('\n Bird product after update:');
        console.log('Images count:', birdProduct.images.length);
        console.log('Images:', JSON.stringify(birdProduct.images, null, 2));

        if (birdProduct.images.length === 2) {
            console.log('\n✅✅✅ SUCCESS! Images saved correctly!');
        } else {
            console.log('\n❌❌❌ FAILED! Expected 2 images, got', birdProduct.images.length);
        }

    } catch (error) {
        console.error('\n❌ Error:', error.response?.data || error.message);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', error.response.data);
        }
    }
}

testProductUpdate();
