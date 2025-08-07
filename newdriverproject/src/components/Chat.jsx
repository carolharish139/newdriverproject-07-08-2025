import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../styles/Chat.css';

const Chat = ({ currentUserId, otherUserId }) => {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(() => fetchMessages(), 3000);
    return () => clearInterval(interval);
  }, [currentUserId, otherUserId]);

  useEffect(() => {
    const chatBox = document.querySelector('.chat-messages');
    if (chatBox) {
      chatBox.scrollTop = chatBox.scrollHeight;
    }
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const response = await axios.get(`http://localhost:3001/api/messages/${currentUserId}/${otherUserId}`);
      setMessages(response.data);
    } catch (error) {
      console.error('שגיאה בקבלת הודעות:', error);
    }
  };

  const sendMessage = async () => {
    if (!text.trim()) return;
    try {
      await axios.post('http://localhost:3001/api/messages', {
        sender_id: currentUserId,
        receiver_id: otherUserId,
        message: text,
      });
      setText('');
      fetchMessages();
    } catch (error) {
      console.error('שגיאה בשליחת הודעה:', error);
    }
  };

  return (
    <div className="chat-box">
      <h2 className="chat-title">💬 צ'אט עם המורה</h2>
      <div className="chat-messages">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={msg.sender_id.toString() === currentUserId.toString() ? 'message sent' : 'message received'}
          >
            {msg.message}
          </div>
        ))}
      </div>
      <div className="chat-input">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="כתוב הודעה..."
        />
        <button onClick={sendMessage}>שלח</button>
      </div>
    </div>
  );
};

export default Chat;
