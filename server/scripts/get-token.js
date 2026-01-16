const jwt = require('jsonwebtoken');
require('dotenv').config();

const secret = process.env.JWT_SECRET || 'your_jwt_secret_key_here';
const token = jwt.sign(
    { id: 1, email: 'admin@kobicrm.com', role: 'ADMIN', name: 'Admin User' },
    secret,
    { expiresIn: '1h' }
);

console.log(token);
