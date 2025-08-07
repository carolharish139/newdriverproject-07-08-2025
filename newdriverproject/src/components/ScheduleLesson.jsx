import React, { useState, useEffect } from 'react';
import '../styles/ScheduleLesson.css';
import SideMenu from './SideMenu';

function ScheduleLesson() {
  const [selectedDate, setSelectedDate] = useState('');
  const [availableHours, setAvailableHours] = useState([]);
  const [selectedHour, setSelectedHour] = useState('');
  const [message, setMessage] = useState('');
  const [myLessons, setMyLessons] = useState([]);

  const userId = localStorage.getItem('userId');

  useEffect(() => {
    if (selectedDate) {
      fetch(`http://localhost:3001/api/availability/by-date/${selectedDate}?user_id=${userId}`)
        .then(res => res.json())
        .then(data => {
          const hours = data.map(item => ({
            id: item.id,
            start_time: item.start_time.slice(0, 5)
          }));
          setAvailableHours(hours);
        });
    }

    fetch(`http://localhost:3001/api/lessons/user/${userId}`)
      .then(res => res.json())
      .then(data => setMyLessons(data));
  }, [selectedDate, message]);

  const handleSchedule = async () => {
    if (!selectedHour) {
      setMessage('יש לבחור שעה לפני קביעת שיעור');
      return;
    }

    try {
      const response = await fetch('http://localhost:3001/api/lessons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: parseInt(userId),
          availability_id: parseInt(selectedHour)
        })
      });

      const text = await response.text();
      if (response.ok) {
        setMessage('✅ השיעור נקבע בהצלחה');
        setSelectedHour('');
      } else {
        setMessage(`❌ ${text}`);
      }
    } catch (err) {
      console.error(err);
      setMessage('שגיאה בחיבור לשרת');
    }
  };

  const handleCancel = async (lessonId) => {
    try {
      await fetch(`http://localhost:3001/api/lessons/${lessonId}`, { method: 'DELETE' });
      setMessage('השיעור בוטל בהצלחה');
    } catch (err) {
      setMessage('שגיאה בביטול שיעור');
    }
  };

  const isWeekend = (dateString) => {
    const day = new Date(dateString).getDay();
    return day === 5 || day === 6;
  };

  return (
    <div className="lesson-wrapper">
      <SideMenu />
      <div className="lesson-content">
        <h2>קביעת שיעור חדש</h2>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => {
            setSelectedDate(e.target.value);
            setSelectedHour('');
            setMessage('');
          }}
          min={new Date().toISOString().split("T")[0]}
        />

        {selectedDate && isWeekend(selectedDate) && (
          <p style={{ color: 'red' }}>לא ניתן לקבוע שיעור בשישי או שבת</p>
        )}

        {selectedDate && !isWeekend(selectedDate) && (
          <>
            <h3>שעות זמינות ל־{new Date(selectedDate).toLocaleDateString('he-IL')}</h3>
            <div className="hours-container">
              {availableHours.map(hour => (
                <button
                  key={hour.id}
                  className={`hour-button ${selectedHour === hour.id ? 'selected' : ''}`}
                  onClick={() => setSelectedHour(hour.id)}
                >
                  {hour.start_time}
                </button>
              ))}
            </div>

            <button className="confirm-button" onClick={handleSchedule}>קבע שיעור</button>
          </>
        )}

        {message && <p className="message-status">{message}</p>}

        <h3>השיעורים שלי</h3>
        <table>
          <thead>
            <tr>
              <th>תאריך</th>
              <th>שעה</th>
              <th>ביטול</th>
            </tr>
          </thead>
          <tbody>
            {myLessons.map(lesson => (
              <tr key={lesson.id}>
                <td>{new Date(lesson.date).toLocaleDateString('he-IL')}</td>
                <td>{lesson.start_time.slice(0, 5)}</td>
                <td>
                  <button onClick={() => handleCancel(lesson.id)}>בטל</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ScheduleLesson;
