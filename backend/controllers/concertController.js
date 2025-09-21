const { v4: uuidv4 } = require('uuid');
const queries = require('../models/queries');

const createConcert = (req, res) => {
  try {
    const { post_id, title, description, start_time, oggpack_setlist } = req.body;
    const userId = req.userId;

    if (!title) {
      return res.status(400).json({ error: 'Concert title is required' });
    }

    const concertId = uuidv4();
    const setlistJson = JSON.stringify(oggpack_setlist || []);

    queries.createConcert.run(
      concertId,
      post_id || null,
      userId,
      title,
      description || '',
      start_time || new Date().toISOString(),
      null, // cover_path
      setlistJson
    );

    const concert = queries.getConcertById.get(concertId);
    res.status(201).json({ concert });
  } catch (error) {
    console.error('Create concert error:', error);
    res.status(500).json({ error: 'Failed to create concert' });
  }
};

const getConcert = (req, res) => {
  try {
    const { id } = req.params;
    const concert = queries.getConcertById.get(id);
    
    if (!concert) {
      return res.status(404).json({ error: 'Concert not found' });
    }

    res.json({ concert });
  } catch (error) {
    console.error('Get concert error:', error);
    res.status(500).json({ error: 'Failed to fetch concert' });
  }
};

const getConcerts = (req, res) => {
  try {
    const concerts = queries.getConcerts.all();
    res.json({ concerts });
  } catch (error) {
    console.error('Get concerts error:', error);
    res.status(500).json({ error: 'Failed to fetch concerts' });
  }
};

const getConcertChats = (req, res) => {
  try {
    const { id } = req.params;
    const chats = queries.getConcertChats.all(id);
    res.json({ chats });
  } catch (error) {
    console.error('Get concert chats error:', error);
    res.status(500).json({ error: 'Failed to fetch chats' });
  }
};

module.exports = {
  createConcert,
  getConcert,
  getConcerts,
  getConcertChats
};