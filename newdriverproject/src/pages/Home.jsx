import React, { useEffect, useState } from 'react';
import SideMenu from '../components/SideMenu';
import '../styles/Home.css';

function Home() {
  const [nextLesson, setNextLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [studentName, setStudentName] = useState('');

  const userId = localStorage.getItem('userId');

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const res = await fetch(`http://localhost:3001/api/users/${userId}`);
        const data = await res.json();
        setStudentName(data.name);
      } catch (err) {
        console.error('שגיאה בשליפת פרטי המשתמש:', err);
      }
    };

    const fetchNextLesson = async () => {
      try {
        const res = await fetch(`http://localhost:3001/api/lessons/user/${userId}`);
        const data = await res.json();

        const now = new Date();
        const upcomingLessons = data.filter(lesson => new Date(lesson.date) >= now);
        upcomingLessons.sort((a, b) => new Date(a.date) - new Date(b.date));

        if (upcomingLessons.length > 0) {
          setNextLesson(upcomingLessons[0]);
        }
      } catch (error) {
        console.error('שגיאה בשליפת שיעורים:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserDetails();
    fetchNextLesson();
  }, [userId]);

  return (
    <div>
      <SideMenu />
      <div className="content">
        <h2 className="welcome-message">שלום {studentName}</h2>

        <div className="reminder-box">
          <h3>תזכורת לשיעור הבא</h3>

          {loading ? (
            <p>טוען מידע...</p>
          ) : nextLesson ? (
            <p>
              השיעור הקרוב שלך נקבע ל־{' '}
              <strong>{new Date(nextLesson.date).toLocaleDateString('he-IL')}</strong>{' '}
              בשעה <strong>{nextLesson.start_time.slice(0, 5)}</strong>.
            </p>
          ) : (
            <p>שיעור הנהיגה הבא שלך עדיין לא נקבע. לחץ על "קביעת שיעור" בצד הימני כדי לקבוע מועד חדש</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Home;
