const { v4: uuidv4 } = require('uuid');
const queries = require('../models/queries');

const getPosts = (req, res) => {
  try {
    const posts = queries.getPosts.all();
    res.json({ posts });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
};

const createPost = (req, res) => {
  try {
    const { oggpack_id, caption } = req.body;
    const userId = req.userId;

    if (!oggpack_id) {
      return res.status(400).json({ error: 'OggPack ID is required' });
    }

    const postId = uuidv4();
    queries.createPost.run(postId, userId, oggpack_id, caption || '');

    const post = queries.getPostById.get(postId);
    res.status(201).json({ post });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ error: 'Failed to create post' });
  }
};

const voteOnPost = (req, res) => {
  try {
    const { id: postId } = req.params;
    const userId = req.userId;

    const voteId = uuidv4();
    queries.createVote.run(voteId, userId, postId);

    const voteCount = queries.getVoteCount.get(postId);
    res.json({ vote_count: voteCount.count });
  } catch (error) {
    console.error('Vote error:', error);
    res.status(500).json({ error: 'Failed to vote' });
  }
};

const getComments = (req, res) => {
  try {
    const { id: postId } = req.params;
    const comments = queries.getCommentsByPost.all(postId);
    res.json({ comments });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
};

const createComment = (req, res) => {
  try {
    const { id: postId } = req.params;
    const { body } = req.body;
    const userId = req.userId;

    if (!body) {
      return res.status(400).json({ error: 'Comment body is required' });
    }

    const commentId = uuidv4();
    queries.createComment.run(commentId, postId, userId, body);

    const comments = queries.getCommentsByPost.all(postId);
    res.status(201).json({ comments });
  } catch (error) {
    console.error('Create comment error:', error);
    res.status(500).json({ error: 'Failed to create comment' });
  }
};

const getPostById = (req, res) => {
  try {
    const { postId } = req.params;
    const post = queries.getPostById.get(postId);
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    res.json({ post });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({ error: 'Failed to fetch post' });
  }
};

module.exports = {
  getPosts,
  createPost,
  voteOnPost,
  getComments,
  createComment,
  getPostById
};