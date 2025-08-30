"use client"
import styles from "./page.module.css";
import { useState, useEffect, useRef } from "react";


export default function Home() {
  const [message, setMessage] = useState("");
  const [response, setResponse] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [streamResponse, setStreamResponse] = useState("");
  const [showResponse, setShowResponse] = useState(false);
  const [showStreamResponse, setShowStreamResponse] = useState(false);
  const streamBubbleRef = useRef(null);

  useEffect(() => {
    if (response) {
      setShowResponse(false);
      setTimeout(() => setShowResponse(true), 100);
    }
  }, [response]);
  useEffect(() => {
    if (streamResponse) {
      setShowStreamResponse(false);
      setTimeout(() => setShowStreamResponse(true), 100);
    }
  }, [streamResponse]);
  useEffect(() => {
    // Auto-scroll to latest stream message
    if (streamBubbleRef.current) {
      streamBubbleRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [streamResponse]);

  //method to collect data and send to backend 
  const handlechat = async()=>{
    setLoading(true);
    setResponse("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message })
      });
      const data = await res.json();
      setResponse(data.response);
    } catch (error) {
      setResponse("Error: " + error.message);
    }
    setLoading(false);
  }

  //method to stream data from backend
  const handleStreamChat = async ()=>{
    setStreaming(true);
    setStreamResponse("");
    try {
      const res = await fetch("/api/chat-stream", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message })
      });
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = JSON.parse(line.slice(6));
            setStreamResponse((prev) => prev + data.content);
          }
        }
      }
    } catch (error) {
      setStreamResponse("Error: " + error.message);
    }
    setStreaming(false);
  }

  return (
    <div className={styles.darkBg}>
      <div className={styles.container}>
        <h1 className={styles.title}>VibeBot</h1>
        <div className={styles.chatCard}>
          <textarea
            className={styles.textarea}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message..."
            rows={4}
            style={{ fontFamily: 'Poppins, sans-serif' }}
          />
          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <button
              className={styles.sendBtn}
              onClick={handlechat}
              disabled={loading}
            >
              {loading ? <span className={styles.loader}></span> : "Send"}
            </button>
            <button
              className={styles.sendBtn}
              style={{ background: 'linear-gradient(90deg, #43cea2 0%, #185a9d 100%)' }}
              onClick={handleStreamChat}
              disabled={streaming}
            >
              {streaming ? <span className={styles.loader}></span> : "Stream Chat"}
            </button>
          </div>
        </div>
        <div className={styles.responseArea}>
          {showResponse && response && (
            <div className={styles.responseBubble}>
              <span className={styles.responseText}>{response}</span>
            </div>
          )}
          {showStreamResponse && streamResponse && (
            <div
              className={styles.responseBubble}
              style={{ background: 'linear-gradient(90deg, #185a9d 0%, #43cea2 100%)', minHeight: '48px', transition: 'all 0.3s' }}
              ref={streamBubbleRef}
            >
              <span className={styles.responseText} style={{ animation: 'typingFade 0.7s' }}>{streamResponse}</span>
            </div>
          )}
        </div>
      </div>
      {/* Custom font import */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;700&display=swap');
        body {
          font-family: 'Poppins', sans-serif;
        }
        @keyframes typingFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
