import React, { useEffect, useState } from 'react';
import TeacherSideMenu from '../components/TeacherSideMenu';
import '../styles/TeacherHome.css';

function TeacherHome() {
  const [todayLessons, setTodayLessons] = useState([]);
  const [tomorrowLessons, setTomorrowLessons] = useState([]);

  useEffect(() => {
    const fetchLessons = async () => {
      try {
        const today = new Date();
        const tomorrow = new Date();
        tomorrow.setDate(today.getDate() + 1);

        const formatDate = (date) => date.toISOString().split('T')[0];

        const todayStr = formatDate(today);
        const tomorrowStr = formatDate(tomorrow);

        const resToday = await fetch(`http://localhost:3001/api/lessons/by-date/${todayStr}`);
        const resTomorrow = await fetch(`http://localhost:3001/api/lessons/by-date/${tomorrowStr}`);

        const dataToday = await resToday.json();
        const dataTomorrow = await resTomorrow.json();

        setTodayLessons(dataToday);
        setTomorrowLessons(dataTomorrow);
      } catch (err) {
        console.error('שגיאה בשליפת שיעורים:', err);
      }
    };

    fetchLessons();
  }, []);

  const renderTable = (lessons) => (
    <table className="lesson-table">
      <thead>
        <tr>
          <th>תלמיד</th>
          <th>תאריך</th>
          <th>שעה</th>
        </tr>
      </thead>
      <tbody>
        {lessons.map((lesson) => (
          <tr key={lesson.id}>
            <td>{lesson.name}</td>
            <td>{new Date(lesson.date).toLocaleDateString('he-IL')}</td>
            <td>{lesson.start_time.slice(0, 5)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <div className="teacher-home">
      <div className="teacher-side-menu">
        <TeacherSideMenu />
      </div>
      <div className="teacher-main-content">
        <div className="lessons-section">
          <h2>שלום מורה</h2>

          <h3>🗓️ שיעורים היום</h3>
          {todayLessons.length > 0 ? renderTable(todayLessons) : <p>אין שיעורים להיום.</p>}

          <h3>📅 שיעורים מחר</h3>
          {tomorrowLessons.length > 0 ? renderTable(tomorrowLessons) : <p>אין שיעורים למחר.</p>}
        </div>
      </div>
    </div>
  );
}

export default TeacherHome;
