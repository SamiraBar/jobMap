// server/routes/chats.js
const router = require('express').Router();
const ChatThread = require('../models/ChatThread');
const Message = require('../models/Message');
const auth = require('../middleware/auth');

// List my chats
router.get('/', auth, async (req, res) => {
  try {
    const filter = req.user.role === 'candidate'
      ? { candidate: req.user.id }
      : { employer: req.user.id };
    const threads = await ChatThread.find(filter)
      .populate('candidate', 'name avatarUrl')
      .populate('employer', 'name avatarUrl')
      .populate('vacancy', 'title company')
      .sort('-updatedAt');
    res.json(threads);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Get messages for a thread
router.get('/:threadId/messages', auth, async (req, res) => {
  try {
    const thread = await ChatThread.findById(req.params.threadId);
    if (!thread) return res.status(404).json({ error: 'Thread not found' });
    const uid = req.user.id;
    if (thread.candidate.toString() !== uid && thread.employer.toString() !== uid) {
      return res.status(403).json({ error: 'Access denied' });
    }
    const messages = await Message.find({ thread: req.params.threadId })
      .populate('sender', 'name avatarUrl')
      .sort('createdAt');
    res.json(messages);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Send message
router.post('/:threadId/messages', auth, async (req, res) => {
  try {
    const thread = await ChatThread.findById(req.params.threadId);
    if (!thread) return res.status(404).json({ error: 'Thread not found' });
    const uid = req.user.id;
    if (thread.candidate.toString() !== uid && thread.employer.toString() !== uid) {
      return res.status(403).json({ error: 'Access denied' });
    }
    const msg = await Message.create({ thread: req.params.threadId, sender: req.user.id, text: req.body.text });
    const populated = await msg.populate('sender', 'name avatarUrl');
    res.status(201).json(populated);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
