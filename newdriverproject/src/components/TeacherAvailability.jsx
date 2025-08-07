import React, { useState, useEffect } from 'react';
import '../styles/TeacherAvailability.css';
import TeacherSideMenu from '../components/TeacherSideMenu'; 

const HOURS = [
  '08:00', '09:00', '10:00', '11:00', '12:00',
  '13:00', '14:00', '15:00', '16:00',
  '17:00', '18:00', '19:00', '20:00'
];

function TeacherAvailability() {
  const [selectedDate, setSelectedDate] = useState('');
  const [availableHours, setAvailableHours] = useState([]);
  const [savedHours, setSavedHours] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (selectedDate) {
      fetch(`http://localhost:3001/api/availability/by-date/${selectedDate}`)
        .then(res => res.json())
        .then(data => {
          const saved = data.map(item => item.start_time.slice(0, 5));
          setSavedHours(saved);
          setAvailableHours(saved);
        });
    }
  }, [selectedDate]);

  const toggleHour = (hour) => {
    if (availableHours.includes(hour)) {
      setAvailableHours(availableHours.filter(h => h !== hour));
    } else {
      setAvailableHours([...availableHours, hour]);
    }
  };

  const handleSave = async () => {
    if (!selectedDate) {
      setMessage("בחר תאריך קודם");
      return;
    }

    await fetch(`http://localhost:3001/api/availability/by-date/${selectedDate}`, {
      method: 'DELETE'
    });

    for (let hour of availableHours) {
      const [h, m] = hour.split(":");
      const endHour = String(parseInt(h) + 1).padStart(2, '0') + ":" + m;

      const response = await fetch('http://localhost:3001/api/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: selectedDate,
          start_time: hour,
          end_time: endHour,
          description: 'זמין'
        })
      });

      if (!response.ok) {
        const msg = await response.text();
        setMessage(`שגיאה: ${msg}`);
        return;
      }
    }

    setMessage("הזמינות נשמרה בהצלחה!");
  };

  const isWeekend = (dateString) => {
    const day = new Date(dateString).getDay();
    return day === 5 || day === 6;
  };

  return (
    <div className="availability-wrapper">
      <TeacherSideMenu />
      <h2>בחר תאריך להוספת זמינות</h2>
      <input
        type="date"
        value={selectedDate}
        onChange={(e) => setSelectedDate(e.target.value)}
        min={new Date().toISOString().split("T")[0]}
      />
      {selectedDate && !isWeekend(selectedDate) && (
        <>
          <h3>בחירת שעות עבור {new Date(selectedDate).toLocaleDateString('he-IL')}</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px' }}>
            {HOURS.map(hour => (
              <button
                key={hour}
                onClick={() => toggleHour(hour)}
                style={{
                  backgroundColor: availableHours.includes(hour) ? '#4CAF50' : '#f44336',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '8px 14px',
                  cursor: 'pointer',
                }}
              >
                {hour}
              </button>
            ))}
          </div>
          <br />
          <button className="save-button" onClick={handleSave}>שמור</button>
           {message && <p className="message-success">{message}</p>}
        </>
      )}
      {selectedDate && isWeekend(selectedDate) && (
        <p style={{ color: 'red' }}>לא ניתן לבחור שישי או שבת</p>
      )}
    </div>
  );
}

export default TeacherAvailability;
