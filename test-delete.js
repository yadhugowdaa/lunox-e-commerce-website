const axios = require('axios');

// Get token from login
axios.post('http://localhost:4000/api/auth/login', {
    email: 'yadhumrgowda9@gmail.com',
    password: 'Admin@123'
})
    .then(loginResponse => {
        const token = loginResponse.data.data.token;
        console.log('Got token:', token.substring(0, 20) + '...');

        // Try to delete product ID 14
        return axios.delete('http://localhost:4000/api/admin/products/14', {
            headers: { Authorization: `Bearer ${token}` }
        });
    })
    .then(deleteResponse => {
        console.log('Delete response:', JSON.stringify(deleteResponse.data, null, 2));
    })
    .catch(error => {
        console.error('Error:', error.response ? error.response.data : error.message);
    });
