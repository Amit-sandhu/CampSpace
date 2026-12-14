/*
 * BEGINNER GUIDE: src/apps/notepad/NotepadApp.jsx
 * This React file defines the NotepadApp component(s) and their visible UI.
 * Read the JSX below as HTML-like structure; JavaScript above/below it supplies the behaviour.
 * Syllabus topics are marked near the code that actually demonstrates them.
 */

import { useEffect, useRef, useState } from 'react';
import { api } from '../../lib/api.js';
import { bindLocationSelect } from '../../lib/storage.js';

// BEGINNER: NotepadApp()
// This component/function is responsible for the NotepadApp part of this feature.
// It keeps that task in one place so the surrounding JSX and state logic are easier to understand.
// FEE topics: JavaScript functions, React components/JSX, and the feature-specific
// concepts used below.
export default function NotepadApp() {
  const textareaRef = useRef(null);
  const locSelectRef = useRef(null);
  const [content, setContent] = useState('');
  const [status, setStatus] = useState('Saved');
  const [wordCount, setWordCount] = useState('0 words · 0 characters');
  const [location, setLocation] = useState('MySQL Cloud (campspace_db)');
  const saveTimerRef = useRef(null);
  const contentRef = useRef('');

  const NOTEPAD_STORAGE_KEY = 'campspace-notepad-text';

  useEffect(() => {
    // Load from localStorage first
    try {
      const saved = localStorage.getItem(NOTEPAD_STORAGE_KEY);
      if (saved !== null) {
        contentRef.current = saved;
        setContent(saved);
        updateCount(saved);
      }
    } catch (err) {
      // ignore
    }

    // Then sync from MySQL
    api('/api/notes', 'GET')
      .then((note) => {
        if (
          note &&
          typeof note.content === 'string' &&
          note.content.length > 0
        ) {
          contentRef.current = note.content;
          setContent(note.content);
          updateCount(note.content);
          try {
            localStorage.setItem(NOTEPAD_STORAGE_KEY, note.content);
          } catch (err) {}
        }
        if (note && note.storageLocation && locSelectRef.current) {
          try {
            localStorage.setItem(
              'campspace-location-notepad',
              note.storageLocation,
            );
          } catch (err) {}
          setLocation(note.storageLocation);
        }
      })
      .catch(() => {});

    // Initialize location selector
    if (locSelectRef.current) {
      bindLocationSelect(locSelectRef.current, 'notepad', () =>
        persistNoteToDb(),
      );
    }
  }, []);

  function updateCount(text) {
    const trimmedText = text.trim();
    const wordCount =
      trimmedText.length > 0 ? trimmedText.split(/\s+/).length : 0;
    const wordLabel = wordCount !== 1 ? 'words' : 'word';
    const charLabel = text.length !== 1 ? 'characters' : 'character';
    setWordCount(`${wordCount} ${wordLabel} · ${text.length} ${charLabel}`);
  }

  function persistNoteToDb(forcedText) {
    const text =
      typeof forcedText === 'string' ? forcedText : contentRef.current;
    const loc = locSelectRef.current ? locSelectRef.current.value : location;
    setLocation(loc);
    try {
      localStorage.setItem(NOTEPAD_STORAGE_KEY, text);
    } catch (err) {}

    api('/api/notes', 'POST', {
      title: 'Quick Note',
      content: text,
      storageLocation: loc,
    })
      .then((res) => {
        setStatus(
          res && res.savedToDisk ? 'Saved (MySQL + Folder)' : 'Saved to MySQL',
        );
      })
      .catch(() => {
        setStatus('Saved locally');
      });
  }

  function handleChange(e) {
    const newContent = e.target.value;
    contentRef.current = newContent;
    setContent(newContent);
    updateCount(newContent);
    setStatus('Editing…');

    clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(persistNoteToDb, 700);
  }

  function handleSave() {
    clearTimeout(saveTimerRef.current);
    persistNoteToDb();
  }

  function handleClear() {
    contentRef.current = '';
    setContent('');
    updateCount('');
    persistNoteToDb('');
    textareaRef.current?.focus();
  }

  return (
    <div className="mainpage-window mainpage-window--notepad">
      <header className="mainpage-window-bar">
        <h2 className="mainpage-window-title">Notepad</h2>
        <button
          className="mainpage-window-action mainpage-window-action--icon"
          id="mainpage-notepad-save"
          onClick={handleSave}
        >
          Save
        </button>
        <button
          className="mainpage-window-action mainpage-window-action--icon"
          id="mainpage-notepad-clear"
          onClick={handleClear}
        >
          Clear
        </button>
      </header>
      <div className="mainpage-window-body mainpage-notepad-body">
        <div className="mainpage-storage-bar">
          <label htmlFor="mainpage-notepad-location">Save to:</label>
          <select
            id="mainpage-notepad-location"
            ref={locSelectRef}
            className="mainpage-storage-select"
            aria-label="Note storage location"
          >
            <option value="MySQL Cloud (campspace_db)">
              MySQL Cloud (campspace_db)
            </option>
            <option value="Desktop/CampSpace">Desktop/CampSpace</option>
            <option value="Documents/CampSpace">Documents/CampSpace</option>
            <option value="__custom__">Custom folder path...</option>
          </select>
        </div>
        <textarea
          ref={textareaRef}
          className="mainpage-notepad-textarea"
          id="mainpage-notepad-textarea"
          placeholder="Start typing..."
          spellCheck="false"
          value={content}
          onChange={handleChange}
        ></textarea>
        <div className="mainpage-notepad-footer">
          <span id="mainpage-notepad-count">{wordCount}</span>
          <span id="mainpage-notepad-status">{status}</span>
        </div>
      </div>
    </div>
  );
}
