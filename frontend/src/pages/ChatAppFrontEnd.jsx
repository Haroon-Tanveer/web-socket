

import React, { useEffect, useRef, useState } from 'react';
import { connectWS } from '../ws';
import { GrSend } from "react-icons/gr";

export default function ChatApp() {
  const socket = useRef();
  const [username, setUsername] = useState('');
  const [isNameSet, setIsNameSet] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const scrollRef = useRef();

  const getCurrentTime = () => {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleSetName = () => {
    if (!username.trim()) return;
    socket.current.emit('JoinRoom', username);
    setIsNameSet(true);
    setMessages([
      {
        sender: 'Dark-Room',
        text: `Hey ${username}! 👋 Welcome to the chat.`,
        time: getCurrentTime(),
      },
    ]);
  };

  const sendMessage = () => {
    if (!input.trim()) return;

    const newMessage = {
      sender: username,
      text: input,
      time: getCurrentTime(),
      id: Date.now(),
    };

    setMessages((m) => [...m, newMessage]);
    socket.current.emit('chatMessage', newMessage);
    setInput('');
  };

  useEffect(() => {
    socket.current = connectWS();

    socket.current.on('connect', () => {
      console.log('✅ Connected to WebSocket server');
    });

    socket.current.on('roomNotice', (name) => {
      setMessages((prev) => [
        ...prev,
        { sender: 'Dark-Room', text: `${name} joined the room 🟢`, time: getCurrentTime() },
      ]);
    });

    socket.current.on('chatMessage', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.current.disconnect();
    };
  }, []);

  // auto-scroll to bottom when messages update
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        fontFamily: 'Poppins, sans-serif',
        color: '#333',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          backgroundColor: '#000000',
          borderRadius: '20px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
          padding: '24px',
          overflow: 'hidden',
        }}
      >
        {!isNameSet ? (
          // Name Input Screen
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '400px',
              gap: '20px',
            }}
          >
            <h1 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#931010' }}>Welcome Dark Room ☠</h1>
            <p style={{ color: '#555', textAlign: 'center', maxWidth: '300px' }}>
              Please enter your name to start chatting with others.
            </p>
            <input
              type="text"
              placeholder="Enter your name..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSetName()}
              style={{
                padding: '10px 14px',
                width: '80%',
                borderRadius: '10px',
                border: '1px solid #ccc',
                outline: 'none',
                fontSize: '1rem',
              }}
            />
            <button
              onClick={handleSetName}
              style={{
                backgroundColor: '#6366f1',
                color: '#000000',
                border: 'none',
                padding: '10px 24px',
                borderRadius: '10px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: '0.3s',
              }}
              onMouseOver={(e) => (e.target.style.backgroundColor = '#6D66F5')}
              onMouseOut={(e) => (e.target.style.backgroundColor = '#6366f1')}
            >
              Start Chat
            </button>
          </div>
        ) : (
          // Chat Screen
          <div style={{ display: 'flex', flexDirection: 'column', height: '500px' }}>
            <div style={{ textAlign: 'center', marginBottom: '12px' }}>
              <h2 style={{ fontWeight: '600', color: '#931010' }}>Dark-Room ☠</h2>
              <p style={{ fontSize: '0.9rem', color: '#6b7280' }}>
                Hello {username}! Start chatting now.
              </p>
            </div>

            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                borderRadius: '12px',
                backgroundColor: '#f9fafb',
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                scrollBehavior: 'smooth',
                boxShadow: 'inset 0 0 6px rgba(0,0,0,0.05)',
              }}
            >
              {messages.map((msg, index) => {
                const isUser = msg.sender === username;
                const isBot = msg.sender === 'bot';
                return (
                  <div
                    key={index}
                    style={{
                      alignSelf: isUser ? 'flex-end' : 'flex-start',
                      backgroundColor: isUser
                        ? '#6366f1'
                        : isBot
                        ? '#e0e7ff'
                        : '#dbeafe',
                      color: isUser ? '#000000' : '#111827',
                      padding: '10px 14px',
                      borderRadius: '16px',
                      maxWidth: '75%',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                      fontSize: '0.95rem',
                      transition: '0.3s',
                    }}
                  >
                    {/* Sender Name */}
                    {!isUser && (
                      <div
                        style={{
                          fontWeight: '600',
                          marginBottom: '4px',
                          fontSize: '0.85rem',
                          color: isBot ? '#6D66F5' : '#1d4ed8',
                        }}
                      >
                        {msg.sender}
                      </div>
                    )}

                    {/* Message Text */}
                    <div>{msg.text}</div>

                    {/* Timestamp */}
                    <div
                      style={{
                        fontSize: '0.75rem',
                        opacity: 0.7,
                        marginTop: '4px',
                        textAlign: isUser ? 'right' : 'left',
                      }}
                    >
                      {msg.time}
                    </div>
                  </div>
                );
              })}
              <div ref={scrollRef} />
            </div>

            <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
              <input
                type="text"
                placeholder="Type your message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                style={{
                  flex: 1,
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1px solid #ccc',
                  fontSize: '0.95rem',
                  outline: 'none',
                  color:'white',
                }}
              />
              <button
                onClick={sendMessage}
                style={{
                  backgroundColor: '#6D66F5',
                  color: '#000000',
                  border: 'none',
                  padding: '10px 18px',
                  borderRadius: '10px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: '0.3s',
                }}
                onMouseOver={(e) => (e.target.style.backgroundColor = '#4338ca')}
                onMouseOut={(e) => (e.target.style.backgroundColor = '#6D66F5')}
              >
                <GrSend/>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
