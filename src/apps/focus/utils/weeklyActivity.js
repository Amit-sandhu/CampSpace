import { getDateString } from "./dateHelpers";

const PREVIOUS_WEEK_DEMO = [
  { offset: 0, task: "DBMS Normalization", type: "Academic", duration: 45, time: "09:00" },
  { offset: 1, task: "Java DSA Practice", type: "Study", duration: 50, time: "10:15" },
  { offset: 2, task: "React Documentation", type: "Learning", duration: 65, time: "11:30" },
  { offset: 4, task: "SQL Joins Revision", type: "Academic", duration: 60, time: "14:00" },
  { offset: 5, task: "Project Work", type: "Project", duration: 35, time: "16:10" },
];

export function isLegacyDemoSession(session) {
  if (session?.isDemoData) return true;

  const id = Number(session?.id);
  return (
    (id >= 1000 && id <= 1005 && session?.recent === false) ||
    (id >= 2001 && id <= 2004)
  );
}

function getMonday(date) {
  const monday = new Date(date);
  const day = monday.getDay();
  monday.setDate(monday.getDate() - (day === 0 ? 6 : day - 1));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

function getWeekDays(currentDate, period) {
  const monday = getMonday(currentDate);
  if (period === "Previous Week") monday.setDate(monday.getDate() - 7);

  return Array.from({ length: 7 }, (_, offset) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + offset);
    return {
      name: date.toLocaleDateString("en-US", { weekday: "short" }),
      date: getDateString(date),
    };
  });
}

function makePreviousWeekDemo(currentDate) {
  const monday = getMonday(currentDate);
  monday.setDate(monday.getDate() - 7);

  return PREVIOUS_WEEK_DEMO.map((item, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + item.offset);
    const dateKey = getDateString(date);
    const start = new Date(`${dateKey}T${item.time}:00`);
    const end = new Date(start.getTime() + item.duration * 60_000);

    return {
      id: `previous-week-sample-${index + 1}`,
      taskId: null,
      task: item.task,
      type: item.type,
      duration: item.duration,
      date: dateKey,
      day: item.time,
      startedAt: start.toISOString(),
      completedAt: end.toISOString(),
      isDemoData: true,
    };
  });
}

function isDateWithin(dateKey, startKey, endKey) {
  return Boolean(dateKey && dateKey >= startKey && dateKey <= endKey);
}

function toLocalDateKey(value) {
  if (!value) return "";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value).slice(0, 10) : getDateString(parsed);
}

export function getWeeklyActivity({ sessions = [], tasks = [], currentDate = new Date(), period = "This Week" }) {
  const todayKey = getDateString(currentDate);
  const days = getWeekDays(currentDate, period);
  const startKey = days[0].date;
  const endKey = days[6].date;
  const savedSessions = sessions.filter((session) => !isLegacyDemoSession(session));
  const realPeriodSessions = savedSessions.filter((session) =>
    isDateWithin(session.date, startKey, endKey)
  );

  const usingSampleHistory = period === "Previous Week" && realPeriodSessions.length === 0;
  const periodSessions = usingSampleHistory
    ? makePreviousWeekDemo(currentDate)
    : realPeriodSessions;

  const visibleDays = days.map((day) => {
    const isElapsed = period === "Previous Week" || day.date < todayKey;
    const daySessions = isElapsed
      ? periodSessions.filter((session) => session.date === day.date)
      : [];
    const minutes = daySessions.reduce(
      (total, session) => total + Number(session.duration || 0),
      0
    );

    return {
      ...day,
      isElapsed,
      hasData: isElapsed && daySessions.length > 0,
      minutes,
      hours: minutes / 60,
      sessionCount: daySessions.length,
      sessions: daySessions,
    };
  });

  const elapsedSessions = visibleDays.flatMap((day) => day.sessions);
  const completedInPeriod = tasks.filter((task) =>
    task.completed && task.completedAt &&
    isDateWithin(toLocalDateKey(task.completedAt), startKey, endKey) &&
    (period === "Previous Week" || toLocalDateKey(task.completedAt) < todayKey)
  ).length;

  const completedTasks = usingSampleHistory && completedInPeriod === 0
    ? 2
    : completedInPeriod;

  const totalMinutes = visibleDays.reduce((total, day) => total + day.minutes, 0);
  const totalSessions = visibleDays.reduce((total, day) => total + day.sessionCount, 0);
  const activeDays = visibleDays.filter((day) => day.sessionCount > 0).length;
  const longestSession = elapsedSessions.reduce((longest, session) => {
    if (!longest || Number(session.duration) > Number(longest.duration)) return session;
    return longest;
  }, null);

  return {
    period,
    startDate: startKey,
    endDate: endKey,
    days: visibleDays,
    sessions: elapsedSessions,
    completedTasks,
    totalMinutes,
    totalHours: totalMinutes / 60,
    totalSessions,
    activeDays,
    longestSession,
    usingSampleHistory,
  };
}
