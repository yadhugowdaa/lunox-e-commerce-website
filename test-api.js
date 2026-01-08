const axios = require('axios');

axios.get('http://localhost:4000/api/public/products')
    .then(response => {
        console.log(JSON.stringify(response.data, null, 2));
    })
    .catch(error => {
        console.error('Error:', error.message);
    });
