// routes/messages.js
const express = require('express');
const router = express.Router();
const db = require('../db');

// שליפת הודעות (GET)
router.get('/:user1/:user2', (req, res) => {
  const { user1, user2 } = req.params;
  db.query(
    `SELECT * FROM messages
     WHERE (sender_id = ? AND receiver_id = ?)
        OR (sender_id = ? AND receiver_id = ?)
     ORDER BY created_at ASC`,
    [user1, user2, user2, user1],
    (err, results) => {
      if (err) {
        console.error('❌ שגיאה בשליפת הודעות:', err);
        return res.status(500).send('שגיאה בשרת');
      }
      res.json(results);
    }
  );
});

// שליחת הודעה (POST)
router.post('/', (req, res) => {
  const { sender_id, receiver_id, message } = req.body;
  db.query(
    'INSERT INTO messages (sender_id, receiver_id, message) VALUES (?, ?, ?)',
    [sender_id, receiver_id, message],
    (err, result) => {
      if (err) {
        console.error('❌ שגיאה בשליחת הודעה:', err);
        return res.status(500).send('שגיאה בשרת');
      }
      res.send('✅ הודעה נשלחה בהצלחה');
    }
  );
});

module.exports = router;
