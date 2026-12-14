/*
 * BEGINNER GUIDE: src/apps/ai-chat/AIChatApp.jsx
 * This React file defines the AIChatApp component(s) and their visible UI.
 * Read the JSX below as HTML-like structure; JavaScript above/below it supplies the behaviour.
 * Syllabus topics are marked near the code that actually demonstrates them.
 */

import { useEffect, useMemo, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
<<<<<<< HEAD
import {
  chatLocationChanged,
  chatStarted,
  fetchAiChats,
  sendChatMessage,
} from "../../store/chatStore.js";
import { STORAGE_LOCATION_PRESETS } from "../../lib/api.js";
=======
import { chatStarted, sendChatMessage } from "../../store/chatStore.js";
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd

const RANDOM_PROMPTS = [
  "Explain array destructuring in JS simply.",
  "How do I optimize React render performance?",
  "Write a Python script to filter JSON data.",
  "What is the difference between Flexbox and Grid?",
  "How do Laplace transforms simplify differential equations?",
  "Generate a CSS glassmorphism card layout.",
  "Write a C function to reverse an array in-place.",
];

const WELCOME_MESSAGES = [
  "Welcome back. What are we working on today?",
  "Good to see you again. Ready to get something done?",
  "Welcome back — let's make today a productive one.",
  "Hey, welcome back. I'm here whenever you need me.",
  "Back again? Nice. What's on your mind?",
  "Welcome back. Pick a problem and let's solve it together.",
];

const GEMINI_MODEL = "gemini-3.6-flash";

// BEGINNER: getApiKey()
// This component/function is responsible for the getApiKey part of this feature.
// It keeps that task in one place so the surrounding JSX and state logic are easier to understand.
// FEE topics: JavaScript functions, React components/JSX, and the feature-specific
// concepts used below.
function getApiKey() {
<<<<<<< HEAD
  return import.meta.env.VITE_GEMINI_API_KEY;
=======
  const config =
    (window.CAMPSPACE_OAUTH_CONFIG &&
      window.CAMPSPACE_OAUTH_CONFIG.gemini) ||
    {};
  const key = config.apiKey || import.meta.env?.VITE_GEMINI_API_KEY || "";
  if (!key || key === "GEMINI_API_KEY") return "";
  return key;
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
}

function formatTime(totalSeconds) {
  if (totalSeconds < 60) {
    return `${totalSeconds}s`;
  }
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes}m`;
}

// BEGINNER: renderMarkdown()
// This component/function is responsible for the renderMarkdown part of this feature.
// It keeps that task in one place so the surrounding JSX and state logic are easier to understand.
// FEE topics: JavaScript functions, React components/JSX, and the feature-specific
// concepts used below.
function renderMarkdown(markdown) {
  const escapeHtml = (value) =>
    String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

<<<<<<< HEAD
  const inlineFormat = (text) => {
    let safe = escapeHtml(text);
    const codeTokens = [];
    safe = safe.replace(/`([^`]+)`/g, (_, code) => {
      const token = `___CODE_${codeTokens.length}___`;
      codeTokens.push(`<code>${code}</code>`);
      return token;
    });
    safe = safe.replace(
      /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>',
    );
    safe = safe.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    safe = safe.replace(/__([^_]+)__/g, "<strong>$1</strong>");
    safe = safe.replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, "<em>$1</em>");
    safe = safe.replace(/(?<!_)_([^_\n]+)_(?!_)/g, "<em>$1</em>");
    for (let i = 0; i < codeTokens.length; i++) {
      safe = safe.replace(`___CODE_${i}___`, codeTokens[i]);
    }
    return safe;
  };

  const lines = String(markdown || "")
    .replace(/\r\n/g, "\n")
    .split("\n");
  const out = [];
  let inCode = false;
  let codeLines = [];

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      if (!inCode) {
        inCode = true;
        codeLines = [];
      } else {
        out.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
        inCode = false;
      }
      continue;
    }
    if (inCode) {
      codeLines.push(line);
      continue;
    }
    const heading = line.match(/^\s{0,3}(#{1,3})\s+(.+)$/);
    if (heading) {
      const lvl = heading[1].length;
      out.push(`<h${lvl}>${inlineFormat(heading[2])}</h${lvl}>`);
    } else if (/^\s*[-*+]\s+(.+)$/.test(line)) {
      out.push(
        `<div>• ${inlineFormat(line.replace(/^\s*[-*+]\s+/, ""))}</div>`,
      );
    } else if (!line.trim()) {
      out.push("<br />");
    } else {
      out.push(`<div>${inlineFormat(line)}</div>`);
    }
  }
  if (inCode) {
    out.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
  }
  return out.join("");
=======
  let safe = escapeHtml(markdown || "");
  safe = safe.replace(/`([^`]+)`/g, "<code>$1</code>");
  safe = safe.replace(
    /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
  );
  safe = safe.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  safe = safe.replace(/__([^_]+)__/g, "<strong>$1</strong>");
  safe = safe.replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, "<em>$1</em>");
  safe = safe.replace(/(?<!_)_([^_\n]+)_(?!_)/g, "<em>$1</em>");
  safe = safe.replace(/\n/g, "<br />");
  return safe;
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
}

// BEGINNER: AIChatApp()
// This component/function is responsible for the AIChatApp part of this feature.
// It keeps that task in one place so the surrounding JSX and state logic are easier to understand.
// FEE topics: JavaScript functions, React components/JSX, and the feature-specific
// concepts used below.
export default function AIChatApp() {
  const welcome = useMemo(
    () => WELCOME_MESSAGES[Math.floor(Math.random() * WELCOME_MESSAGES.length)],
    [],
  );

  // GLOBAL STATE (Redux Toolkit): the same chat store used by the Cami AI page.
  const dispatch = useDispatch();
<<<<<<< HEAD
  const { history, status, storageLocation } = useSelector(
    (state) => state.chat,
  );
=======
  const { history, status } = useSelector((state) => state.chat);
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
  const isSending = status === "loading";

  // LOCAL STATE (useState): only this window cares about these.
  const [input, setInput] = useState("");
  const [suggestedPrompts, setSuggestedPrompts] = useState([]);
  const [elapsedTime, setElapsedTime] = useState(0);

  const messagesContainerRef = useRef(null);

<<<<<<< HEAD
  // Opening the window starts on a fresh chat and syncs saved sessions from MySQL.
  useEffect(() => {
    dispatch(chatStarted());
    dispatch(fetchAiChats());
  }, [dispatch]);

  const handleLocationChange = (e) => {
    const val = e.target.value;
    if (val === "__custom__") {
      const custom = window.prompt(
        "Enter folder path to store AI chats:",
        storageLocation,
      );
      if (custom && custom.trim()) {
        dispatch(chatLocationChanged(custom.trim()));
      }
      return;
    }
    dispatch(chatLocationChanged(val));
  };
=======
  // Opening the window starts on a fresh chat.
  useEffect(() => {
    dispatch(chatStarted());
  }, [dispatch]);

  const windowStyle = useMemo(
    () => ({
      "--mainpage-x": "780px",
      "--mainpage-y": "460px",
      "--mainpage-w": "400px"
    }),
    []
  );
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd

  // Pick 3 random prompt suggestions on load
  useEffect(() => {
    const shuffled = [...RANDOM_PROMPTS].sort(() => 0.5 - Math.random());
    setSuggestedPrompts(shuffled.slice(0, 3));
  }, []);

  // Timer interval hook triggered when isSending changes
  useEffect(() => {
    let timerId;
    if (isSending) {
      setElapsedTime(0);
      timerId = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    } else {
      setElapsedTime(0);
    }

    return () => {
      if (timerId) clearInterval(timerId);
    };
  }, [isSending]);

<<<<<<< HEAD
  // Scroll inside the chat window only when messages or loading state change
  useEffect(() => {
    const el = messagesContainerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [history, isSending]);
=======
  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, isSending, elapsedTime]);
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd

  function sendMessage(textToSend) {
    const text = (textToSend || input).trim();
    if (isSending || !text) return;

<<<<<<< HEAD
    dispatch(
      sendChatMessage({ text, apiKey: getApiKey(), model: GEMINI_MODEL }),
    );
=======
    dispatch(sendChatMessage({ text, apiKey: getApiKey(), model: GEMINI_MODEL }));
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
    if (!textToSend) setInput("");
  }

  // BEGINNER: handleKeyDown()
  // Main job: perform one focused task for this file.
  // It receives data/props, performs the required work, and returns the result or UI.
  // Keeping this job in one function makes the code easier to follow during the PPT.
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="mainpage-window mainpage-window--aichat">
      <header className="mainpage-window-bar">
        <h2 className="mainpage-window-title">Cami</h2>
        <select
          className="mainpage-code-lang-select mainpage-location-select"
          aria-label="AI chat storage location"
          title={`Save chats to: ${storageLocation}`}
          value={
            STORAGE_LOCATION_PRESETS.includes(storageLocation)
              ? storageLocation
              : "__custom_val__"
          }
          onChange={handleLocationChange}
        >
          {STORAGE_LOCATION_PRESETS.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
          {!STORAGE_LOCATION_PRESETS.includes(storageLocation) && (
            <option value="__custom_val__">{storageLocation}</option>
          )}
          <option value="__custom__">Custom folder path...</option>
        </select>
      </header>

      <div className="mainpage-window-body mainpage-aichat-body">
        {/*
           Campus chat interface containing messages and the message input. — FEE
           topics: JSX + semantic HTML + event handling; className connects this
           structure to the CSS styling.
        */}
        <div className="mainpage-aichat-messages" ref={messagesContainerRef}>
          {/*
             Campus chat interface containing messages and the message input. — FEE
             topics: JSX + semantic HTML + event handling; className connects this
             structure to the CSS styling.
          */}
          {history.length === 0 && (
            <div
              className="cami-welcome"
              style={{ padding: "12px 0", textAlign: "center" }}
            >
              {/*
                 Welcome area with the current date and quick actions. — FEE topics: JSX
                 + semantic HTML; className connects this structure to the CSS styling.
              */}
              <h2 style={{ fontSize: "1rem", fontWeight: "500", opacity: 0.8 }}>
                {welcome}
              </h2>
            </div>
          )}

          {history.map((msg, idx) => (
            <div
              key={`${idx}-${msg.role}`}
              className={`cami-msg-row ${msg.role === "model" ? "ai" : msg.role}`}
            >
              <div
                className={`cami-avatar ${msg.role === "model" ? "ai" : msg.role}`}
              >
                {msg.role === "model" ? "✦" : msg.role === "error" ? "!" : "U"}
              </div>
              {msg.role === "user" ? (
                <div className="cami-msg-bubble">{msg.text}</div>
              ) : (
                <div
                  className="cami-msg-bubble"
                  dangerouslySetInnerHTML={{
                    __html: renderMarkdown(msg.text),
                  }}
                />
              )}
            </div>
          ))}

          {isSending && (
            <div className="cami-msg-row ai">
              <div className="cami-avatar ai">✦</div>
              <div className="cami-msg-bubble typing">
                Thinking ({formatTime(elapsedTime)})...
              </div>
            </div>
          )}
        </div>

        {history.length === 0 && (
          <div className="cami-prompt-chips">
            {suggestedPrompts.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                className="cami-chip"
                onClick={() => sendMessage(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        <div className="mainpage-aichat-input-row">
          {/*
             Campus chat interface containing messages and the message input. — FEE
             topics: JSX + semantic HTML + event handling; className connects this
             structure to the CSS styling.
          */}
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Cami..."
            autoComplete="off"
            maxLength={4000}
          />
          <button
            type="button"
            onClick={() => sendMessage()}
            disabled={isSending || !input.trim()}
            aria-label="Send"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
