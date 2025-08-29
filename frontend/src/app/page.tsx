"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";

export default function ChatPage() {
  const [messages, setMessages] = useState<
    { text: string; sender: "user" | "bot" }[]
  >([]);
  const [inputValue, setInputValue] = useState("");
  const chatboxRef = useRef<HTMLDivElement>(null);
  const [sending, setSending] = useState(false);

  const appendMessage = (text: string, sender: "user" | "bot") => {
    setMessages((prev) => [...prev, { text, sender }]);
  };

  const sendMessage = async () => {
    const message = inputValue.trim();
    if (!message) return;

    appendMessage(message, "user");
    setInputValue("");
    setSending(true);

    try {
      const res = await fetch("http://127.0.0.1:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });

      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      appendMessage(data.response, "bot");
    } catch (err) {
      appendMessage("Error: Could not reach the server.", "bot");
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") sendMessage();
  };

  useEffect(() => {
    if (chatboxRef.current) {
      chatboxRef.current.scrollTop = chatboxRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="container">
      <header className="chat-header">
        <div className="bot-info">
          <Image
            src="/logo.jpg"
            alt="Bot Logo"
            width={40}
            height={40}
            className="bot-header-logo"
          />
          <h3>Tisfoulla Bot</h3>
        </div>
      </header>

      <div id="chatbox" className="chatbox" ref={chatboxRef}>
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.sender}`}>
            {msg.sender === "bot" && (
              <Image
                src="/logo.jpg"
                alt="Bot"
                width={30}
                height={30}
                className="bot-chat-logo"
              />
            )}
            <span className="text-bubble">{msg.text}</span>
          </div>
        ))}
      </div>

      <div className="input-area">
        <input
          type="text"
          placeholder="Type a message..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={sending}
        />
        <button onClick={sendMessage} disabled={sending}>
          <i className="fa-solid fa-paper-plane"></i>
        </button>
      </div>
    </div>
  );
}
