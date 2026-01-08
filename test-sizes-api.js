const axios = require('axios');

axios.get('http://localhost:4000/api/public/products/slug/lion2')
    .then(response => {
        console.log('API Response:');
        console.log(JSON.stringify(response.data, null, 2));
        console.log('\n\nSizes field specifically:');
        console.log(JSON.stringify(response.data.data.sizes, null, 2));
    })
    .catch(error => {
        console.error('Error:', error.message);
        if (error.response) {
            console.error('Response:', error.response.data);
        }
    });
