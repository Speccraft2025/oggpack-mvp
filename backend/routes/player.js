const express = require('express');
const { getPostById } = require('../controllers/socialController');

const router = express.Router();

router.get('/post/:postId', getPostById);

module.exports = router;