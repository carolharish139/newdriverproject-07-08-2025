import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Register.css';

const Register = () => {
  const [idNumber, setIdNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');

  const navigate = useNavigate();

  const validateInputs = () => {
    const idRegex = /^\d{9}$/;
    const phoneRegex = /^05\d{8}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!idRegex.test(idNumber)) {
      return 'תעודת זהות חייבת להכיל בדיוק 9 ספרות';
    }
    if (fullName.trim() === '') {
      return 'יש להזין שם מלא';
    }
    if (!emailRegex.test(email)) {
      return 'כתובת מייל לא תקינה';
    }
    if (!phoneRegex.test(phone)) {
      return 'מספר טלפון חייב להכיל 10 ספרות ולהתחיל ב-05';
    }
    if (password.length < 6) {
      return 'סיסמה חייבת להכיל לפחות 6 תווים';
    }
    return '';
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const validationError = validateInputs();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      const response = await fetch('http://localhost:3001/api/users/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idNumber, // הוספת ת"ז לבקשה
          name: fullName,
          email,
          phone,
          password,
          birth_date: birthDate,
          address
        })
      });

      if (response.ok) {
        alert('נרשמת בהצלחה! חזור להתחברות.');
        navigate('/');
      } else {
        const msg = await response.text();
        setError(msg);
      }
    } catch (err) {
      console.error(err);
      setError('שגיאה בחיבור לשרת');
    }
  };

  const handleBackToLogin = () => {
    navigate('/');
  };

  return (
    <div className="register-container">
      <h2>הרשמה</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={handleRegister}>
        <input type="text" placeholder="תעודת זהות" value={idNumber} onChange={(e) => setIdNumber(e.target.value)} required />
        <input type="text" placeholder="שם מלא" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
        <input type="email" placeholder="מייל" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="tel" placeholder="טלפון" value={phone} onChange={(e) => setPhone(e.target.value)} required />
        <input type="password" placeholder="סיסמה" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <input type="date" placeholder="תאריך לידה" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} required />
        <input type="text" placeholder="כתובת" value={address} onChange={(e) => setAddress(e.target.value)} required />
        <button type="submit">הרשמה</button>
      </form>
      <button onClick={handleBackToLogin} className="back-button">חזור להתחברות</button>
    </div>
  );
};

export default Register;