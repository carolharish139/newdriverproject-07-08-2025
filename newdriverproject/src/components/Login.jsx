import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Login.css';

const Login = () => {
  const [idNumber, setIdNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!idNumber || !password) {
      setError('נא למלא את כל השדות');
      return;
    }

    try {
      const response = await fetch('http://localhost:3001/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idNumber, password })
      });

      if (response.ok) {
        const data = await response.json();
        alert(`ברוך הבא, ${data.user.name}!`);

        localStorage.setItem('userRole', data.user.role);
        localStorage.setItem('userName', data.user.name);
        localStorage.setItem('userId', data.user.idNumber);

        if (data.user.role === 'admin') {
          navigate('/teacher-availability');
        } else {
          navigate('/home');
        }
      } else {
        const msg = await response.text();
        setError(msg);
      }
    } catch (err) {
      console.error(err);
      setError('שגיאה בחיבור לשרת');
    }
  };

  const handleRegister = () => {
    navigate('/register');
  };

  return (
    <div className="login-container">
      <h2>התחברות</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={handleLogin}>
        <input
          type="text"
          placeholder="תעודת זהות"
          value={idNumber}
          onChange={(e) => setIdNumber(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="סיסמה"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">התחבר</button>
      </form>
      <button onClick={handleRegister} className="back-button">הרשמה</button>
    </div>
  );
};

export default Login;
