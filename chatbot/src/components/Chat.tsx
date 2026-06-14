/*import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

interface Message {
  id: number;
  text: string;
  isUser: boolean;
}

const Chat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Retry function with exponential backoff
  const retryRequest = async (userInput: string, attempt: number = 1, maxAttempts: number = 3): Promise<string> => {
    try {
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: 'You are Assure Rig AI, a helpful assistant for oil & gas safety. Focus on HSE, digital permits, rig management, and industry best practices.' },
            { role: 'user', content: userInput }
          ],
          max_tokens: 150,  // Reduced slightly for efficiency
          temperature: 0.7,
        },
        {
          headers: {
            'Authorization': `Bearer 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`,
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data.choices[0].message.content;
    } catch (error: any) {
      if (error.response?.status === 429 && attempt < maxAttempts) {
        // Exponential backoff: wait 2^attempt seconds (e.g., 2s, 4s, 8s)
        const waitTime = Math.pow(2, attempt) * 1000;
        console.warn(`Rate limit hit. Retrying in ${waitTime/1000}s... (Attempt ${attempt}/${maxAttempts})`);
        
        // Optional: Add a temporary message for UX
        if (attempt === 1) {
          setMessages((prev) => [...prev, { id: Date.now() + 0.5, text: 'Hit rate limit—rettrying shortly...', isUser: false }]);
        }
        
        await new Promise(resolve => setTimeout(resolve, waitTime));
        return retryRequest(userInput, attempt + 1, maxAttempts);
      } else {
        console.error('API Error:', error);
        throw error;  // Re-throw for final error handling
      }
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { id: Date.now(), text: input, isUser: true };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const botText = await retryRequest(input);
      const botMessage: Message = { id: Date.now() + 1, text: botText, isUser: false };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = { 
        id: Date.now() + 1, 
        text: 'Sorry, I encountered an error (possibly rate limit). Please try again in a minute or check your OpenAI usage.', 
        isUser: false 
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="chat-container">
      <div className="messages">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`message ${msg.isUser ? 'user-message' : 'bot-message'}`}
          >
            {msg.text}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSend} className="input-form">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your question about rig safety..."
          className="input-field"
          disabled={isLoading}
        />
        <button type="submit" className="send-button" disabled={isLoading || !input.trim()}>
          {isLoading ? '...' : 'Send'}
        </button>
      </form>
    </div>
  );
};

export default Chat;*/
import { useState, useRef, useEffect } from "react";
import type { FormEvent } from "react";
import "../styles/Chat.css";

/* ---------------- Types ---------------- */

interface Message {
  role: "user" | "bot";
  content: string;
  timestamp: Date;
}

/* Speech Recognition types */
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

/* ---------------- Component ---------------- */

function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [listening, setListening] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
  
  <div className="bg-text">ASSURERIG AI</div>


  /* ---------------- Quick Questions ---------------- */

  const QUICK_QUESTIONS = [
    "What services does AssureRig provide?",
    "Tell me about your IT solutions",
    "How can I contact your support team?",
    "Do you offer custom software development?",
    "Where is AssureRig located?"
  ];

  /* ---------------- Scroll Fix ---------------- */

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  /* ---------------- Voice Output ---------------- */

  const speak = (text: string) => {
    if (!window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 1;
    utterance.pitch = 1;
    speechSynthesis.speak(utterance);
  };

  /* ---------------- Voice Input ---------------- */
const startListening = async () => {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert("Use Chrome or Edge for voice input.");
    return;
  }

  try {
    await navigator.mediaDevices.getUserMedia({ audio: true });

    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.interimResults = true;     // 🔥 IMPORTANT
    recognition.continuous = true;         // 🔥 IMPORTANT
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      console.log("🎤 Listening...");
      setListening(true);
    };

    recognition.onresult = (event: any) => {
      let transcript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }

      console.log("🎙️ Recognized:", transcript);
      setInput(transcript);
    };

    recognition.onerror = (event: any) => {
      console.error("Speech error:", event.error);

      if (event.error === "no-speech") {
        console.warn("No speech detected, try speaking louder.");
      }

      setListening(false);
    };

    recognition.onend = () => {
      console.log("🛑 Stopped listening");
      setListening(false);
    };

    recognition.start();
    recognitionRef.current = recognition;

  } catch (err) {
    alert("Microphone access blocked.");
    console.error(err);
  }
};


  /* ---------------- Send Message ---------------- */

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMessage: Message = {
      role: "user",
      content: text,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`${BACKEND_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });

      const data = await res.json();

      const botMessage: Message = {
        role: "bot",
        content: data.reply || "No response from AI",
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, botMessage]);
      speak(botMessage.content); // 🔊 AI speaks
    } catch {
      setMessages(prev => [
        ...prev,
        {
          role: "bot",
          content: "⚠️ Server error. Please try again.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- Form Submit ---------------- */

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  /* ---------------- ESC Close ---------------- */

  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, []);

  /* ---------------- Floating Button ---------------- */

  if (!isOpen) {
    return (
      <button className="chat-toggle" onClick={() => setIsOpen(true)}>
        💬
      </button>
    );
  }

  /* ---------------- UI ---------------- */

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h3>AssureRig AI Assistant</h3>
        <button className="close-btn" onClick={() => setIsOpen(false)}>
          ×
        </button>
      </div>

      <div className="messages">
        {messages.length === 0 && (
          <>
            <div className="welcome-message">
              Hello 👋 I’m AssureRig’s AI assistant.  
              How can I help you today?
            </div>

            <div className="quick-questions">
              {QUICK_QUESTIONS.map((q, i) => (
                <button
                  key={i}
                  className="quick-question"
                  onClick={() => sendMessage(q)}
                  disabled={loading}
                >
                  {q}
                </button>
              ))}
            </div>
          </>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            <div className="message-content">{msg.content}</div>
            <div className="timestamp">
              {msg.timestamp.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>
        ))}

        {loading && (
          <div className="message bot">
            <div className="message-content">Thinking...</div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="input-form">
        <button
          type="button"
          className="mic-btn"
          onClick={startListening}
          disabled={loading}
        >
          {listening ? "🎙️" : "🎤"}
        </button>

        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type or speak..."
          disabled={loading}
        />

        <button type="submit" disabled={loading || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}

export default Chat;
