const express = require('express');
const { 
  createConcert, 
  getConcert, 
  getConcerts,
  getConcertChats
} = require('../controllers/concertController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.post('/concerts', authenticateToken, createConcert);
router.get('/concerts', getConcerts);
router.get('/concerts/:id', getConcert);
router.get('/concerts/:id/chats', getConcertChats);

module.exports = router;