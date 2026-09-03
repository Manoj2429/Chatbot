import React, { useState, useRef, useEffect } from "react";
import "./Chat.css";

const QUICK_REPLIES = ["Hello!", "Tell me a joke", "What time is it?", "Help"];

const formatNow = () =>
  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isTyping]);

  const sendMessage = async (overrideText) => {
    const userText = (overrideText ?? input).trim();
    if (!userText || isTyping) return;

    setInput("");
    setMessages((prev) => [
      ...prev,
      { sender: "user", text: userText, time: formatNow() },
    ]);
    setIsTyping(true);

    try {
      const response = await fetch("http://localhost:5000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: userText }),
      });

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      const data = await response.json();
      setIsOnline(true);

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: data.response || "No response from server",
          time: data.timestamp || formatNow(),
        },
      ]);
    } catch (error) {
      console.error("Fetch error:", error);
      setIsOnline(false);

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "Error connecting to server. Is the backend running?",
          time: formatNow(),
        },
      ]);
    } finally {
      setIsTyping(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      sendMessage();
    }
  };

  const clearChat = () => setMessages([]);

  return (
    <div className="chat-container">
      <header className="chat-header">
        <div className="bot-avatar">N</div>
        <div className="header-text">
          <h2>Nova</h2>
          <span className={`status ${isOnline ? "online" : "offline"}`}>
            <span className="status-dot" />
            {isOnline ? "Online" : "Offline"}
          </span>
        </div>
        <button
          className="clear-btn"
          onClick={clearChat}
          disabled={messages.length === 0}
          aria-label="Clear conversation"
        >
          Clear
        </button>
      </header>

      <div className="chat-box" ref={scrollRef}>
        {messages.length === 0 && !isTyping && (
          <div className="empty-state">
            <p>Say hi to start the conversation.</p>
            <div className="quick-replies">
              {QUICK_REPLIES.map((text) => (
                <button
                  key={text}
                  className="quick-reply"
                  onClick={() => sendMessage(text)}
                >
                  {text}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, index) => (
          <div
            key={index}
            className={`message-row ${
              msg.sender === "user" ? "row-user" : "row-bot"
            }`}
          >
            {msg.sender === "bot" && <div className="avatar">N</div>}
            <div className="bubble-group">
              <div
                className={
                  msg.sender === "user" ? "user-message" : "bot-message"
                }
              >
                {msg.text}
              </div>
              <span className="timestamp">{msg.time}</span>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="message-row row-bot">
            <div className="avatar">N</div>
            <div className="bubble-group">
              <div className="bot-message typing-indicator">
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="input-area">
        <input
          ref={inputRef}
          type="text"
          placeholder="Message Nova..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyPress}
          disabled={isTyping}
        />
        <button
          className="send-btn"
          onClick={() => sendMessage()}
          disabled={isTyping || !input.trim()}
          aria-label="Send message"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
            <path
              d="M3 11.5L20 4L12.5 21L10.5 13.5L3 11.5Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default Chat;
