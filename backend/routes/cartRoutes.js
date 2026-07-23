const express = require('express');
const router = express.Router();
const { getCart, syncCart, addToCart, removeFromCart, clearCart } = require('../controllers/cartController');
const userAuthMiddleware = require('../middleware/auth');

router.use(userAuthMiddleware);

router.get('/', getCart);
router.post('/sync', syncCart);
router.post('/add', addToCart);
router.delete('/item/:productId', removeFromCart);
router.delete('/', clearCart);

module.exports = router;
