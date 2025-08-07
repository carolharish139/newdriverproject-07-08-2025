import React, { useState } from 'react';
import SideMenu from '../components/SideMenu';
import '../styles/Feedback.css';

const Feedback = () => {
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    const userId = localStorage.getItem('userId'); // ✅ תיקון כאן

    if (!userId) {
      alert('משתמש לא מחובר');
      return;
    }

    try {
      const response = await fetch('http://localhost:3001/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, message })
      });

      if (response.ok) {
        alert("תודה! המשוב שלך התקבל.");
        setMessage('');
      } else {
        alert("שגיאה בשליחת המשוב");
      }
    } catch (error) {
      console.error('שגיאה:', error);
      alert("שגיאה בשרת");
    }
  };

  return (
    <div className="feedback-page">
      <SideMenu />
      <div className="feedback-container">
        <h2 className="feedback-title">📝 משוב תלמיד</h2>
        <form className="feedback-form" onSubmit={handleSubmit}>
          <label>כתוב את המשוב שלך:</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="כתוב כאן את המשוב או השאלה שלך למורה..."
            rows="6"
          />
          <button type="submit" className="submit-button">שלח משוב</button>
        </form>
      </div>
    </div>
  );
};

export default Feedback;
