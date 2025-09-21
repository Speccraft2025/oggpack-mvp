const db = require('./db');

const queries = {
  // Users
  getUserByUsername: db.prepare('SELECT * FROM users WHERE username = ?'),
  getUserById: db.prepare('SELECT * FROM users WHERE id = ?'),
  createUser: db.prepare(`
    INSERT INTO users (id, username, password_hash, display_name, role)
    VALUES (?, ?, ?, ?, ?)
  `),

  // OggPacks
  createOggPack: db.prepare(`
    INSERT INTO oggpacks (id, user_id, title, description, file_path, cover_path, metadata_json)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `),
  getOggPackById: db.prepare('SELECT * FROM oggpacks WHERE id = ?'),
  getOggPacksByUser: db.prepare('SELECT * FROM oggpacks WHERE user_id = ?'),

  // Posts
  createPost: db.prepare(`
    INSERT INTO posts (id, user_id, oggpack_id, caption)
    VALUES (?, ?, ?, ?)
  `),
  getPosts: db.prepare(`
    SELECT p.*, u.display_name, u.username, o.title as oggpack_title, o.cover_path, o.file_path,
           COUNT(DISTINCT v.id) as vote_count,
           COUNT(DISTINCT c.id) as comment_count
    FROM posts p
    JOIN users u ON p.user_id = u.id
    LEFT JOIN oggpacks o ON p.oggpack_id = o.id
    LEFT JOIN votes v ON p.id = v.post_id
    LEFT JOIN comments c ON p.id = c.post_id
    GROUP BY p.id
    ORDER BY p.created_at DESC
  `),
  getPostById: db.prepare(`
    SELECT p.*, u.display_name, u.username, o.title as oggpack_title, o.cover_path, o.file_path, o.metadata_json,
           COUNT(DISTINCT v.id) as vote_count,
           COUNT(DISTINCT c.id) as comment_count
    FROM posts p
    JOIN users u ON p.user_id = u.id
    LEFT JOIN oggpacks o ON p.oggpack_id = o.id
    LEFT JOIN votes v ON p.id = v.post_id
    LEFT JOIN comments c ON p.id = c.post_id
    WHERE p.id = ?
    GROUP BY p.id
  `),

  // Votes
  createVote: db.prepare('INSERT OR IGNORE INTO votes (id, user_id, post_id) VALUES (?, ?, ?)'),
  getVoteCount: db.prepare('SELECT COUNT(*) as count FROM votes WHERE post_id = ?'),
  hasUserVoted: db.prepare('SELECT id FROM votes WHERE user_id = ? AND post_id = ?'),

  // Comments
  createComment: db.prepare(`
    INSERT INTO comments (id, post_id, user_id, body)
    VALUES (?, ?, ?, ?)
  `),
  getCommentsByPost: db.prepare(`
    SELECT c.*, u.display_name, u.username
    FROM comments c
    JOIN users u ON c.user_id = u.id
    WHERE c.post_id = ?
    ORDER BY c.created_at ASC
  `),

  // Concerts
  createConcert: db.prepare(`
    INSERT INTO concerts (id, post_id, host_user_id, title, description, start_time, cover_path, oggpack_setlist)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `),
  getConcertById: db.prepare(`
    SELECT c.*, u.display_name as host_display_name, u.username as host_username
    FROM concerts c
    JOIN users u ON c.host_user_id = u.id
    WHERE c.id = ?
  `),
  getConcerts: db.prepare(`
    SELECT c.*, u.display_name as host_display_name, u.username as host_username
    FROM concerts c
    JOIN users u ON c.host_user_id = u.id
    ORDER BY c.start_time DESC
  `),

  // Concert Chat
  createConcertChat: db.prepare(`
    INSERT INTO concert_chats (id, concert_id, user_id, message)
    VALUES (?, ?, ?, ?)
  `),
  getConcertChats: db.prepare(`
    SELECT cc.*, u.display_name, u.username
    FROM concert_chats cc
    JOIN users u ON cc.user_id = u.id
    WHERE cc.concert_id = ?
    ORDER BY cc.created_at ASC
  `),

  // Concert Reactions
  createConcertReaction: db.prepare(`
    INSERT INTO concert_reactions (id, concert_id, user_id, reaction_type)
    VALUES (?, ?, ?, ?)
  `),
  getConcertReactionCount: db.prepare(`
    SELECT COUNT(*) as count FROM concert_reactions 
    WHERE concert_id = ? AND reaction_type = ?
  `)
};

module.exports = queries;