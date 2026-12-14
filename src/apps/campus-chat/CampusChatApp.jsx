import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../../lib/api.js";
import { bindLocationSelect } from "../../lib/storage.js";
import { useAuth } from "../../context/AuthContext.jsx";

const PAGE_SIZE = 15;
const DEMO_TEXTS = [
  "Anyone joining the library study group today?",
  "Shared my notes from the last lecture.",
  "Reminder to submit the assignment before the deadline.",
  "The lab session was really helpful today.",
  "Does anyone have the reference book for this topic?",
  "Good luck with the upcoming tests!",
  "The campus cafe has a new study corner.",
  "Can someone explain the last question from class?",
  "Project discussion after lunch?",
  "I found a useful resource for our subject.",
];

export default function CampusChatApp() {
  const messagesRef = useRef(null);
  const locationSelectRef = useRef(null);
  const inputRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const [storageLocation, setStorageLocation] = useState(
    "MySQL Cloud (campspace_db)",
  );
  const [beforeId, setBeforeId] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);
  const [demoBatch, setDemoBatch] = useState(0);
  const [status, setStatus] = useState("");
  const { user } = useAuth();

  const loadLatest = useCallback(async () => {
    const result = await api(`/api/campus-chat?limit=${PAGE_SIZE}`);
    const list = result.messages || [];
    setMessages(list);
    setBeforeId(result.nextBeforeId || null);
    setHasMore(Boolean(result.hasMore));
    setTotalCount(Number(result.totalCount || 0));
    requestAnimationFrame(() => {
      if (messagesRef.current)
        messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    });
  }, []);

  useEffect(() => {
    if (locationSelectRef.current) {
      const getLoc = bindLocationSelect(
        locationSelectRef.current,
        "chat",
        setStorageLocation,
      );
      setStorageLocation(getLoc());
    }
    loadLatest().catch(() =>
      setStatus("Could not load messages. Check that the server is running."),
    );
  }, [loadLatest]);

  useEffect(() => {
    const interval = setInterval(() => {
      api(`/api/campus-chat?limit=${PAGE_SIZE}`)
        .then((result) => {
          const newest = result.messages || [];
          setTotalCount(Number(result.totalCount || 0));
          setMessages((current) => {
            const merged = new Map(current.map((item) => [item.id, item]));
            newest.forEach((item) => merged.set(item.id, item));
            return [...merged.values()].sort((a, b) => a.id - b.id);
          });
        })
        .catch(() => {});
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  async function loadOlder() {
    if (!hasMore || loadingOlder || !beforeId) return;
    const container = messagesRef.current;
    const previousHeight = container?.scrollHeight || 0;
    setLoadingOlder(true);
    try {
      const result = await api(
        `/api/campus-chat?limit=${PAGE_SIZE}&beforeId=${beforeId}`,
      );
      const older = result.messages || [];
      setMessages((current) => [...older, ...current]);
      setBeforeId(result.nextBeforeId || null);
      setHasMore(Boolean(result.hasMore));
      requestAnimationFrame(() => {
        if (container)
          container.scrollTop += container.scrollHeight - previousHeight;
      });
    } catch {
      setStatus("Unable to load older messages.");
    } finally {
      setLoadingOlder(false);
    }
  }

  async function deleteMessage(message, scope) {
    try {
      await api(
        `/api/campus-chat/${message.id}/${scope === "everyone" ? "for-everyone" : "for-me"}`,
        { method: "DELETE" },
      );
      setMessages((current) =>
        current.filter((item) => item.id !== message.id),
      );
      setTotalCount((count) => Math.max(0, count - 1));
      setStatus(
        scope === "everyone"
          ? "Message deleted for everyone."
          : "Message deleted from your view.",
      );
    } catch (error) {
      setStatus(error.message || "Could not delete message.");
    }
  }

  async function clearChat() {
    if (
      !window.confirm(
        "Clear your Campus Chat view? Other students will still see their messages.",
      )
    )
      return;
    try {
      await api("/api/campus-chat/clear", { method: "DELETE" });
      setMessages([]);
      setTotalCount(0);
      setHasMore(false);
      setBeforeId(null);
      setStatus("Your chat view has been cleared.");
    } catch (error) {
      setStatus(error.message || "Could not clear chat.");
    }
  }

  function handleMessagesScroll(event) {
    if (event.currentTarget.scrollTop <= 36) loadOlder();
  }

  async function sendMessage(text) {
    if (!text.trim()) return;
    const author = (user && (user.name || user.email)) || "Student";
    try {
      await api("/api/campus-chat", {
        method: "POST",
        body: { author, text: text.trim(), storageLocation },
      });
      await loadLatest();
    } catch (error) {
      setStatus(error.message || "Message could not be sent.");
    }
  }

  async function addRandomBatch() {
    if (demoBusy) return;
    setDemoBusy(true);
    setStatus("Fetching demo users and preparing 100 messages...");
    try {
      const response = await fetch("https://dummyjson.com/users?limit=0");
      if (!response.ok)
        throw new Error("DummyJSON users could not be fetched.");
      const data = await response.json();
      const allUsers = data.users || [];
      if (allUsers.length < 100)
        throw new Error("DummyJSON did not return enough users for a batch.");
      const start = (demoBatch * 100) % allUsers.length;
      const fetchedUsers = Array.from(
        { length: 100 },
        (_, index) => allUsers[(start + index) % allUsers.length],
      );
      const batch = fetchedUsers.map((person, index) => ({
        author: `${person.firstName} ${person.lastName}`,
        authorEmail: `demo-${person.id}@dummyjson.local`,
        text: DEMO_TEXTS[Math.floor(Math.random() * DEMO_TEXTS.length)],
        storageLocation,
      }));
      await api("/api/campus-chat/demo-batch", {
        method: "POST",
        body: { messages: batch },
      });
      setDemoBatch((value) => value + 1);
      await loadLatest();
      setStatus(
        `Added 100 demo messages from 100 fetched DummyJSON users. Total demo batches: ${demoBatch + 1}.`,
      );
    } catch (error) {
      setStatus(error.message || "Could not add the demo batch.");
    } finally {
      setDemoBusy(false);
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      const value = inputRef.current.value;
      inputRef.current.value = "";
      sendMessage(value);
    }
  }

  return (
    <div className="mainpage-window mainpage-window--chat">
      <header className="mainpage-window-bar">
        <h2 className="mainpage-window-title">Campus Chat</h2>
      </header>
      <div className="mainpage-window-body mainpage-chat-body">
        <p className="mainpage-chat-hint">
          Campus message board. Messages are saved in MySQL and synced across
          devices. Showing {messages.length} of {totalCount} messages.
        </p>
        <div className="mainpage-storage-bar mainpage-storage-bar--chat">
          <label htmlFor="mainpage-chat-location">Save to:</label>
          <select
            id="mainpage-chat-location"
            ref={locationSelectRef}
            className="mainpage-storage-select"
            aria-label="Campus chat storage location"
          >
            <option value="MySQL Cloud (campspace_db)">
              MySQL Cloud (campspace_db)
            </option>
            <option value="Desktop/CampSpace">Desktop/CampSpace</option>
            <option value="Documents/CampSpace">Documents/CampSpace</option>
            <option value="__custom__">Custom folder path...</option>
          </select>
          <button
            type="button"
            className="mainpage-window-action"
            onClick={clearChat}
          >
            Clear chat
          </button>
          <button
            type="button"
            className="mainpage-window-action"
            onClick={addRandomBatch}
            disabled={demoBusy}
          >
            {demoBusy ? "Adding batch..." : "Add 100 random demo messages"}
          </button>
        </div>
        <div
          className="mainpage-chat-messages"
          id="mainpage-chat-messages"
          ref={messagesRef}
          onScroll={handleMessagesScroll}
        >
          {loadingOlder && (
            <div className="chat-load-older" role="status">
              Loading older messages...
            </div>
          )}
          {messages.map((msg) => {
            const own =
              user && msg.authorEmail && msg.authorEmail === user.email;
            return (
              <div
                key={msg.id}
                className={`mainpage-chat-msg ${own ? "mainpage-chat-msg--own" : "mainpage-chat-msg--other"}`}
              >
                <div className="mainpage-chat-msg-meta">
                  {own ? "You" : msg.author || "Anonymous"}
                  {msg.createdAt
                    ? " · " +
                      new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : ""}
                </div>
                <div className="mainpage-chat-msg-bubble">{msg.text}</div>
                <div className="campus-chat-message-actions">
                  <button
                    type="button"
                    onClick={() => deleteMessage(msg, "me")}
                  >
                    Delete for me
                  </button>
                  {own && (
                    <button
                      type="button"
                      onClick={() => deleteMessage(msg, "everyone")}
                    >
                      Delete for everyone
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {messages.length === 0 && (
            <div className="mainpage-chat-empty">
              No messages yet. Be the first to post!
            </div>
          )}
        </div>
        {status && (
          <div className="campus-chat-status" role="status">
            {status}
          </div>
        )}
        <div className="mainpage-chat-input-row">
          <input
            type="text"
            ref={inputRef}
            id="mainpage-chat-input"
            placeholder="Share a note..."
            autoComplete="off"
            maxLength="500"
            onKeyDown={handleKeyDown}
          />
          <button
            id="mainpage-chat-send"
            type="button"
            aria-label="Send"
            onClick={() => {
              const value = inputRef.current.value;
              inputRef.current.value = "";
              sendMessage(value);
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
