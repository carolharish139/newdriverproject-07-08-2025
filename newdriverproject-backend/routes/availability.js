const express = require('express');
const router = express.Router();
const db = require('../db');

// שליפת זמינות לפי תאריך, מסננת שעות שכבר נקבע להן שיעור ע"י אחרים
router.get('/by-date/:date', (req, res) => {
  const { date } = req.params;
  const { user_id } = req.query;

  const query = `
    SELECT a.id, a.start_time, a.end_time, a.description
    FROM availability a
    LEFT JOIN lessons l ON a.id = l.availability_id
    WHERE a.date = ?
    AND (l.id IS NULL OR l.user_id = ?)
  `;

  db.query(query, [date, user_id], (err, results) => {
    if (err) return res.status(500).send('שגיאה בשליפת זמינות');
    res.json(results);
  });
});

// מחיקת זמינות לפי תאריך (לא שונה)
router.delete('/by-date/:date', (req, res) => {
  const { date } = req.params;
  const query = `DELETE FROM availability WHERE date = ?`;
  db.query(query, [date], (err) => {
    if (err) return res.status(500).send('Error deleting availability');
    res.send('Deleted');
  });
});

// הוספת זמינות חדשה
router.post('/', (req, res) => {
  const { date, start_time, end_time, description } = req.body;
  const checkQuery = `SELECT * FROM availability WHERE date = ? AND start_time = ?`;

  db.query(checkQuery, [date, start_time], (err, results) => {
    if (err) return res.status(500).send('Error checking existing time');
    if (results.length > 0) return res.status(400).send('זמינות כבר קיימת בתאריך ובשעה זו');

    const insertQuery = `INSERT INTO availability (date, start_time, end_time, description) VALUES (?, ?, ?, ?)`;
    db.query(insertQuery, [date, start_time, end_time, description], (err2) => {
      if (err2) return res.status(500).send('Error adding availability');
      res.status(201).send('Availability added');
    });
  });
});

module.exports = router;
