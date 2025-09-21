const express = require('express');
const { 
  getPosts, 
  createPost, 
  voteOnPost, 
  getComments, 
  createComment,
  getPostById
} = require('../controllers/socialController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/posts', getPosts);
router.post('/posts', authenticateToken, createPost);
router.post('/posts/:id/vote', authenticateToken, voteOnPost);
router.get('/posts/:id/comments', getComments);
router.post('/posts/:id/comments', authenticateToken, createComment);

module.exports = router;