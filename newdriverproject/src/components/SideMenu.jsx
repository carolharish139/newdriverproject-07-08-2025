import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/SideMenu.css';

const SideMenu = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    const confirmLogout = window.confirm('האם אתה בטוח שאתה רוצה להתנתק מהמערכת?');
    if (confirmLogout) {
      // ניקוי כל פרטי התחברות אם קיימים
      localStorage.removeItem('token'); // במידה ויש לך token
      sessionStorage.removeItem('token'); // במידה ויש session

      // אופציונלית – אם השרת תומך בקריאה לנתק session:
      // fetch('http://localhost:3001/api/users/logout', {
      //   method: 'POST',
      //   credentials: 'include'
      // });

      navigate('/'); // מחזיר לדף ההתחברות
    }
    // אם המשתמש בחר "לא" – לא עושים כלום
  };

  return (
    <div className="side-menu">
      <Link to="/Home">בית</Link>
      <Link to="/profile">פרטים אישיים</Link>
      <Link to="/schedule">קביעת שיעור</Link>
      <Link to="/payment">תשלום</Link>
      <Link to="/feedback">משוב</Link>
      <button onClick={handleLogout} className="logout-button">התנתקות</button>
    </div>
  );
};

export default SideMenu;
