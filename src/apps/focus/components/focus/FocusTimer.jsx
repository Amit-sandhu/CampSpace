<<<<<<< HEAD

import { useContext, useEffect, useRef, useState } from "react";
import FocusDashboardContext from "./FocusDashboardContext";
=======
/*
 * CHANGED in this file (what + why):
 *  - CONTEXT: tasks + onSessionComplete come from FocusDashboardContext instead of props
 *  - BUG FIX: the old timer called onSessionComplete from inside a setState updater.
 *    React may run updaters twice (StrictMode), which could save one session twice.
 *    Now a 1-second setTimeout counts down and a ref (completionHandledRef) makes
 *    sure the finished session is saved exactly once.
 */
import {
  useContext,
  useEffect,
  useRef,
  useState
} from "react";
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd

import {
  ClockIcon,
  PlayIcon,
  PauseIcon,
  RefreshIcon
} from "../common/Icons";

import FocusDashboardContext from "./FocusDashboardContext";

import "./FocusTimer.css";

const POMODORO_SECONDS = 25 * 60;
<<<<<<< HEAD
const MAX_CUSTOM_MINUTES = 180;

function FocusTimer() {
  // Tasks and the save-session handler come from the Focus page context.
  const { tasks, onSessionComplete } = useContext(FocusDashboardContext);
=======

function FocusTimer() {
  const { tasks, onSessionComplete } =
    useContext(FocusDashboardContext);

>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
  const [mode, setMode] = useState("pomodoro");
  const [customMinutes, setCustomMinutes] = useState(60);
  const [timeLeft, setTimeLeft] = useState(POMODORO_SECONDS);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState("");
<<<<<<< HEAD
  const [notice, setNotice] = useState("");

  const completionHandled = useRef(false);
  const startedAtRef = useRef(null);
=======

  // Prevent the same timer completion from being saved twice.
  const completionHandledRef = useRef(false);
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd

  const totalTime =
    mode === "pomodoro"
      ? POMODORO_SECONDS
      : customMinutes * 60;

  const isLocked =
<<<<<<< HEAD
    isRunning || (timeLeft > 0 && timeLeft < totalTime);

  const progress =
    totalTime > 0
      ? ((totalTime - timeLeft) / totalTime) * 100
      : 0;

  // Countdown timer.
=======
    isRunning ||
    (timeLeft > 0 && timeLeft < totalTime);

  // Timer countdown and one-time session completion.
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
  useEffect(() => {
    if (!isRunning) {
      return undefined;
    }

<<<<<<< HEAD
    const intervalId = window.setInterval(() => {
      setTimeLeft((previousTime) =>
        Math.max(0, previousTime - 1)
      );
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isRunning]);

  // Save the session when the countdown reaches zero.
  useEffect(() => {
    if (
      timeLeft !== 0 ||
      !isRunning ||
      completionHandled.current
    ) {
      return undefined;
    }

    completionHandled.current = true;

    const timeoutId = window.setTimeout(() => {
      setIsRunning(false);

      const selectedTask = tasks.find(
        (task) => String(task.id) === String(selectedTaskId)
      );

      if (!selectedTask) {
        setNotice("Selected task was not found.");
        return;
      }

      const session = {
        taskId: selectedTask.id,
        task: selectedTask.title,
        category: selectedTask.type || selectedTask.category || "Study",

        // This is the timer mode, not the task category.
        sessionType:
          mode === "pomodoro" ? "POMODORO" : "CUSTOM",

        duration: Math.ceil(totalTime / 60),
        startedAt:
          startedAtRef.current || new Date().toISOString()
      };

      setNotice("Saving your focus session...");

      Promise.resolve(onSessionComplete(session))
        .then(() => {
          setNotice("Your focus session has been saved.");
          startedAtRef.current = null;
        })
        .catch((error) => {
          console.error("Focus session save failed:", error);

          setNotice(
            error.message || "Unable to save focus session."
          );
        });
    }, 0);

=======
    const timeoutId = window.setTimeout(() => {
      if (timeLeft <= 1) {
        setTimeLeft(0);
        setIsRunning(false);

        if (completionHandledRef.current) {
          return;
        }

        completionHandledRef.current = true;

        const selectedTask = tasks.find(
          (task) => task.id === Number(selectedTaskId)
        );

        if (selectedTask) {
          onSessionComplete({
            taskId: selectedTask.id,
            task: selectedTask.title,
            type: selectedTask.type,
            duration: Math.ceil(totalTime / 60)
          });
        }

        return;
      }

      setTimeLeft(timeLeft - 1);
    }, 1000);

>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
    return () => window.clearTimeout(timeoutId);
  }, [
    timeLeft,
    isRunning,
    timeLeft,
    tasks,
    selectedTaskId,
    mode,
    totalTime,
    onSessionComplete
  ]);

  function startTimer() {
<<<<<<< HEAD
    const selectedTask = tasks.find(
      (task) => String(task.id) === String(selectedTaskId)
    );

    if (!selectedTask) {
      setNotice("Select a task before starting your focus session.");
      return;
    }

    setNotice("");

    if (timeLeft === 0) {
      completionHandled.current = false;
      startedAtRef.current = new Date().toISOString();
      setTimeLeft(totalTime);
    } else if (!startedAtRef.current) {
      startedAtRef.current = new Date().toISOString();
=======
    if (selectedTaskId === "") {
      alert("Please select a task first.");
      return;
    }

    completionHandledRef.current = false;

    if (timeLeft === 0) {
      setTimeLeft(totalTime);
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
    }

    setIsRunning(true);
  }

  function pauseTimer() {
    setIsRunning(false);
  }

  function resetTimer() {
<<<<<<< HEAD
    completionHandled.current = false;
    startedAtRef.current = null;
    setIsRunning(false);
    setTimeLeft(totalTime);
    setNotice("");
  }

  function choosePomodoro() {
    completionHandled.current = false;
    startedAtRef.current = null;
    setIsRunning(false);
    setMode("pomodoro");
    setTimeLeft(POMODORO_SECONDS);
    setNotice("");
  }

  function chooseCustom() {
    completionHandled.current = false;
    startedAtRef.current = null;
    setIsRunning(false);
    setMode("custom");
    setTimeLeft(customMinutes * 60);
    setNotice("");
  }

  function changeMinutes(event) {
    const rawValue = Number(event.target.value);

    const minutes = Math.min(
      MAX_CUSTOM_MINUTES,
      Math.max(1, Number.isFinite(rawValue) ? rawValue : 1)
    );

    setCustomMinutes(minutes);

    if (!isRunning && mode === "custom") {
      completionHandled.current = false;
      startedAtRef.current = null;
=======
    setIsRunning(false);
    completionHandledRef.current = false;
    setTimeLeft(totalTime);
  }

  function choosePomodoro() {
    setIsRunning(false);
    completionHandledRef.current = false;
    setMode("pomodoro");
    setTimeLeft(POMODORO_SECONDS);
  }

  function chooseCustom() {
    setIsRunning(false);
    completionHandledRef.current = false;
    setMode("custom");
    setTimeLeft(customMinutes * 60);
  }

  function changeMinutes(event) {
    const value = Number(event.target.value);
    // Keep custom sessions within the range exposed by the input.
    const minutes = Math.min(180, Math.max(1, Math.floor(value || 1)));

    setCustomMinutes(minutes);

    if (!isRunning && mode === "custom") {
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
      setTimeLeft(minutes * 60);
    }
  }

  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  }

<<<<<<< HEAD
  return (
    <section className="timer-card" aria-labelledby="focus-timer-title">
      <div className="timer-header">
        <div className="timer-title">
          <span><ClockIcon /></span>
          <h2 id="focus-timer-title">Focus Timer</h2>
        </div>
      </div>

      <div className="timer-tabs" role="group" aria-label="Timer mode">
        <button
          type="button"
          className={mode === "pomodoro" ? "timer-tab active" : "timer-tab"}
          onClick={choosePomodoro}
          aria-pressed={mode === "pomodoro"}
          disabled={isLocked}
        >
          Pomodoro · 25 min
        </button>

        <button
          type="button"
          className={mode === "custom" ? "timer-tab active" : "timer-tab"}
          onClick={chooseCustom}
          aria-pressed={mode === "custom"}
          disabled={isLocked}
=======
  const progress =
    totalTime === 0
      ? 0
      : ((totalTime - timeLeft) / totalTime) * 100;

  return (
    <section className="timer-card">
      <div className="timer-header">
        <div className="timer-title">
          <span>
            <ClockIcon />
          </span>
          <h2>Focus Timer</h2>
        </div>
      </div>

      <div className="timer-tabs">
        <button
          type="button"
          className={
            mode === "pomodoro"
              ? "timer-tab active"
              : "timer-tab"
          }
          onClick={choosePomodoro}
          disabled={isLocked}
          aria-pressed={mode === "pomodoro"}
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
        >
          Custom timer
        </button>
<<<<<<< HEAD
=======

        <button
          type="button"
          className={
            mode === "custom"
              ? "timer-tab active"
              : "timer-tab"
          }
          onClick={chooseCustom}
          disabled={isLocked}
          aria-pressed={mode === "custom"}
        >
          Timer (Custom)
        </button>
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
      </div>

      {mode === "custom" && (
        <div className="custom-time">
<<<<<<< HEAD
          <label htmlFor="custom-focus-minutes">Minutes</label>
=======
          <label>Minutes</label>
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd

          <input
            id="custom-focus-minutes"
            type="number"
            min="1"
<<<<<<< HEAD
            max={MAX_CUSTOM_MINUTES}
=======
            max="180"
            step="1"
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
            value={customMinutes}
            onChange={changeMinutes}
            disabled={isLocked}
          />
        </div>
      )}

      <div className="timer-select">
<<<<<<< HEAD
        <label htmlFor="focus-task-select">Select task</label>

        <select
          id="focus-task-select"
          value={selectedTaskId}
          onChange={(event) => {
            setSelectedTaskId(event.target.value);
            setNotice("");
          }}
          disabled={isLocked}
        >
          <option value="">Choose a task to focus on</option>

          {tasks.map((task) => (
            <option key={task.id} value={String(task.id)}>
              {task.title} — {task.type || task.category || "Study"}
=======
        <label>Select Task</label>

        <select
          value={selectedTaskId}
          onChange={(event) =>
            setSelectedTaskId(event.target.value)
          }
          disabled={isLocked}
        >
          <option value="">Select a task</option>

          {tasks.map((task) => (
            <option key={task.id} value={task.id}>
              {task.title} — {task.type}
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
            </option>
          ))}
        </select>
      </div>

      <div className="timer-circle-area">
        <div
          className="timer-circle"
          style={{
<<<<<<< HEAD
            background: `conic-gradient(#2563eb ${progress}%, #dce7f5 ${progress}% 100%)`
=======
            background: `conic-gradient(
              #2563eb ${progress}%,
              #dce7f5 ${progress}% 100%
            )`
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
          }}
          role="img"
          aria-label={`${formatTime(timeLeft)} remaining`}
        >
          <div className="timer-circle-inner">
            <strong>{formatTime(timeLeft)}</strong>

            <span>
              {isRunning
                ? "Focusing now"
                : timeLeft === 0
                  ? "Session complete"
                  : "Ready to focus"}
            </span>
          </div>
        </div>
      </div>

      <div className="timer-controls">
        <button
          type="button"
          className="timer-start"
          onClick={isRunning ? pauseTimer : startTimer}
        >
          {isRunning ? (
            <>
              <PauseIcon />
              <span>Pause</span>
            </>
          ) : (
            <>
              <PlayIcon />
              <span>Start focus</span>
            </>
          )}
        </button>

        <button
          type="button"
          className="timer-reset"
          onClick={resetTimer}
          aria-label="Reset timer"
        >
          <RefreshIcon />
        </button>
      </div>
<<<<<<< HEAD

      {notice && (
        <p className="timer-notice" role="status" aria-live="polite">
          {notice}
        </p>
      )}
=======
>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd
    </section>
  );
}

export default FocusTimer;