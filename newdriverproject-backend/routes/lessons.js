const express = require('express');
const router = express.Router();
const db = require('../db');

// קביעת שיעור חדש
router.post('/', (req, res) => {
  const { user_id, availability_id } = req.body;

  if (!user_id || !availability_id) {
    return res.status(400).send('user_id ו-availability_id נדרשים');
  }

  // שלב 1: שליפת תאריך
  const getDateQuery = 'SELECT date FROM availability WHERE id = ?';
  db.query(getDateQuery, [availability_id], (err, dateResult) => {
    if (err || dateResult.length === 0) {
      return res.status(500).send('שגיאה בשליפת תאריך מהזמינות');
    }

    const selectedDate = dateResult[0].date;

    // שלב 2: בדיקת שיעור אחר באותו יום לאותו תלמיד
    const checkStudentQuery = `
      SELECT * FROM lessons l
      JOIN availability a ON l.availability_id = a.id
      WHERE l.user_id = ? AND a.date = ?
    `;
    db.query(checkStudentQuery, [user_id, selectedDate], (err2, studentResult) => {
      if (err2) return res.status(500).send('שגיאה בבדיקת שיעור קיים');

      if (studentResult.length > 0) {
        return res.status(400).send('כבר נקבע לך שיעור ביום זה');
      }

      // שלב 3: בדיקה אם השעה תפוסה ע"י מישהו אחר
      const checkHourQuery = `SELECT * FROM lessons WHERE availability_id = ?`;
      db.query(checkHourQuery, [availability_id], (err3, hourResult) => {
        if (err3) return res.status(500).send('שגיאה בבדיקת שעה תפוסה');

        if (hourResult.length > 0) {
          return res.status(409).send('שיעור כבר נקבע לשעה זו');
        }

        // שלב 4: הכנסת שיעור חדש
        const insertQuery = `
          INSERT INTO lessons (user_id, availability_id, created_at)
          VALUES (?, ?, NOW())
        `;
        db.query(insertQuery, [user_id, availability_id], (err4) => {
          if (err4) return res.status(500).send('שגיאה בשמירת שיעור');
          res.status(201).send('השיעור נשמר בהצלחה!');
        });
      });
    });
  });
});

// שליפת שיעורים של תלמיד לפי userId
router.get('/user/:userId', (req, res) => {
  const { userId } = req.params;
  const query = `
    SELECT l.id, a.date, a.start_time 
    FROM lessons l
    JOIN availability a ON l.availability_id = a.id
    WHERE l.user_id = ?
    ORDER BY a.date, a.start_time
  `;
  db.query(query, [userId], (err, results) => {
    if (err) return res.status(500).send('שגיאה בשליפת שיעורים');
    res.json(results);
  });
});

// ביטול שיעור
router.delete('/:lessonId', (req, res) => {
  const { lessonId } = req.params;
  const query = `DELETE FROM lessons WHERE id = ?`;
  db.query(query, [lessonId], (err) => {
    if (err) return res.status(500).send('שגיאה בביטול שיעור');
    res.send('השיעור בוטל');
  });
});

// שליפת כל השיעורים בתאריך מסוים
router.get('/by-date/:date', (req, res) => {
  const { date } = req.params;
  const query = `
    SELECT l.id, a.date, a.start_time, u.name 
    FROM lessons l
    JOIN availability a ON l.availability_id = a.id
    JOIN users u ON l.user_id = u.user_id
    WHERE a.date = ?
    ORDER BY a.start_time
  `;
  db.query(query, [date], (err, results) => {
    if (err) return res.status(500).send('שגיאה בשליפת שיעורים');
    res.json(results);
  });
});


module.exports = router;
