const express = require('express');
const { getMessages, getMessagesWithContact, getConversations, createMessage } = require('../controllers/messageController');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, getMessages);
router.get('/conversations', auth, getConversations);
router.get('/:contactId', auth, getMessagesWithContact);
router.post('/', auth, createMessage);

module.exports = router;