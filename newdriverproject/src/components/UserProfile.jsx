import React, { useEffect, useState } from 'react';
import SideMenu from './SideMenu';
import '../styles/UserProfile.css';

function UserProfile() {
  const [userData, setUserData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [error, setError] = useState('');
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    if (!userId) {
      setError('משתמש לא מחובר');
      return;
    }

    fetch(`http://localhost:3001/api/users/${userId}`)
      .then(res => {
        if (!res.ok) throw new Error('שגיאה בשליפת נתוני משתמש');
        return res.json();
      })
      .then(data => {
        setUserData(data);
        setFormData(data);
      })
      .catch(err => {
        console.error(err);
        setError('שגיאה בטעינת פרטי המשתמש');
      });
  }, []);

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value });
  };

  const handleSave = () => {
    fetch(`http://localhost:3001/api/users/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    })
      .then(res => {
        if (!res.ok) throw new Error('שגיאה בעדכון פרטי המשתמש');
        return res.text();
      })
      .then(() => {
        setUserData(formData);
        setIsEditing(false);
      })
      .catch(err => {
        console.error(err);
        setError('שגיאה בעדכון הפרטים');
      });
  };

  if (error) return <div className="user-profile"><p>{error}</p></div>;
  if (!userData) return <div className="user-profile"><p>טוען פרטים...</p></div>;

  return (
    <div className="user-profile">
      <SideMenu />
      <div className="user-info">
        <h2>פרטי המשתמש </h2>

        {isEditing ? (
          <>
            <p><strong>שם:</strong> <input name="name" value={formData.name} onChange={handleChange} /></p>
            <p><strong>אימייל:</strong> <input name="email" value={formData.email} onChange={handleChange} /></p>
            <p><strong>טלפון:</strong> <input name="phone" value={formData.phone} onChange={handleChange} /></p>
            <p><strong>תאריך לידה:</strong> <input name="birth_date" type="date" value={formData.birth_date?.substring(0, 10)} onChange={handleChange} /></p>
            <p><strong>כתובת:</strong> <input name="address" value={formData.address} onChange={handleChange} /></p>
            <button onClick={handleSave}>שמור</button>
            <button onClick={() => setIsEditing(false)}>ביטול</button>
          </>
        ) : (
          <>
            <p><strong>שם:</strong> {userData.name}</p>
            <p><strong>תעודת זהות:</strong> {userData.user_id}</p>
            <p><strong>טלפון:</strong> {userData.phone}</p>
            <p><strong>אימייל:</strong> {userData.email}</p>
            <p><strong>תאריך לידה:</strong> {new Date(userData.birth_date).toLocaleDateString()}</p>
            <p><strong>כתובת:</strong> {userData.address}</p>
            <p><strong>תפקיד:</strong> {userData.role === 'admin' ? 'מורה (מנהל)' : 'תלמיד'}</p>
            <button className="edit-button" onClick={() => setIsEditing(true)}>ערוך פרטים</button>
          </>
        )}
      </div>
    </div>
  );
}

export default UserProfile;
