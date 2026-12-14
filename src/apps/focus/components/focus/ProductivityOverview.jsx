import { memo } from "react";
import {
  BarChart3Icon,
  ClockIcon,
  CheckIcon,
  FlameIcon,
} from "../common/Icons";
import "./ProductivityOverview.css";

function formatHours(value) {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}h` : `${rounded.toFixed(1)}h`;
}

<<<<<<< HEAD
function ProductivityOverview({ activity, period, onPeriodChange }) {
  const maxHours = Math.max(2, Math.ceil(Math.max(0, ...activity.days.map((day) => day.hours))));
  const scaleMarks = [4, 3, 2, 1, 0].map((step) => (maxHours / 4) * step);
=======

function ProductivityOverview({
  sessions = [],
  tasks = [],
  currentDate
}) {

  const [week, setWeek] =
    useState("This Week");


  /* =====================================================
     CURRENT WEEK
  ===================================================== */

  const currentWeek =
    useMemo(() => {

      const today =
        new Date(
          currentDate
        );

      const day =
        today.getDay();

      const mondayOffset =
        day === 0
          ? 6
          : day - 1;


      const monday =
        new Date(
          today
        );

      monday.setDate(
        today.getDate() -
        mondayOffset
      );


      const days = [];


      for (
        let i = 0;
        i < 7;
        i++
      ) {

        const date =
          new Date(
            monday
          );

        date.setDate(
          monday.getDate() +
          i
        );


        days.push({

          name:
            date.toLocaleDateString(
              "en-US",
              {
                weekday:
                  "short"
              }
            ),

          date:
            getDateString(date)

        });
      }


      return days;

    }, [
      currentDate
    ]);


  /* =====================================================
     PREVIOUS WEEK
  ===================================================== */

  const previousWeek =
    useMemo(() => {

      return currentWeek.map(
        (day) => {

          const date =
            new Date(
              day.date
            );


          date.setDate(
            date.getDate() -
            7
          );


          return {

            name:
              day.name,

            date:
              getDateString(date)

          };

        }
      );

    }, [
      currentWeek
    ]);


  const selectedDays =
    week === "This Week"
      ? currentWeek
      : previousWeek;

  // A presentation-friendly fallback keeps Previous Week useful when a new
  // installation has no recorded sessions for that date range. These values
  // are only shown in this chart; real session data is never changed or saved.
  const previousWeekSampleMinutes = [45, 60, 35, 75, 50, 30, 40];

  const hasPreviousWeekSessions =
    useMemo(
      () =>
        previousWeek.some((day) =>
          sessions.some((session) => session.date === day.date)
        ),
      [previousWeek, sessions]
    );

  const showPreviousWeekSampleData =
    week === "Previous Week" && !hasPreviousWeekSessions;

  /* =====================================================
     GRAPH DATA
  ===================================================== */

  const graphData =
    useMemo(() => {

      return selectedDays.map(
        (day, index) => {

          // Today's summary excludes seeded demo rows (recent: false). Keep historical
          // seeded rows for the rest of the week, but don't inflate today's chart bar.
          const isCurrentDay = day.date === getDateString(currentDate);
          const daySessions =
            sessions.filter(
              (session) =>
                session.date === day.date &&
                (!isCurrentDay || session.recent !== false)
            );


          const recordedMinutes =
            daySessions.reduce(
              (
                total,
                session
              ) =>
                total +
                Number(
                  session.duration || 0
                ),
              0
            );

          const minutes = showPreviousWeekSampleData
            ? previousWeekSampleMinutes[index]
            : recordedMinutes;

          const sessionCount = showPreviousWeekSampleData
            ? 1
            : sessions.filter((session) => session.date === day.date).length;

          return {

            name:
              day.name,

            date:
              day.date,

            minutes,

            sessionCount,

            hours:
              minutes / 60
          };

        }
      );

    }, [
      selectedDays,
      sessions,
      currentDate,
      showPreviousWeekSampleData
    ]);


  /* =====================================================
     TOTAL
  ===================================================== */

  const totalMinutes =
    graphData.reduce(
      (total, day) =>
        total +
        day.minutes,
      0
    );


  const totalHours =
    totalMinutes / 60;


  /* =====================================================
     SESSIONS
  ===================================================== */

  const totalSessions =
    graphData.reduce(
      (total, day) => total + day.sessionCount,
      0
    );


  /* =====================================================
     TASKS
  ===================================================== */

  const completedTasks =
    tasks.filter(
      (task) =>
        task.completed
    ).length;


  const taskCompletion =
    tasks.length === 0
      ? 0
      :
      Math.round(
        (
          completedTasks /
          tasks.length
        ) * 100
      );


  /* =====================================================
     TODAY
  ===================================================== */

  const today =
    getDateString(
      new Date(
        currentDate
      )
    );


  /* =====================================================
     MAX HOURS
  ===================================================== */

  const maxHours =
    Math.max(
      2,
      Math.ceil(
        Math.max(
          0,
          ...graphData.map(
            (day) =>
              day.hours
          )
        )
      )
    );


  /* =====================================================
     SCALE LABELS
  ===================================================== */

  const scaleMarks =
    [4, 3, 2, 1, 0].map(
      (step) =>
        (maxHours / 4) * step
    );

>>>>>>> 8d62025f1099419805a127fa12a8132c45588cdd

  return (
    <section className="productivity-card" aria-labelledby="productivity-overview-title">
      <div className="productivity-header">
        <div className="productivity-title">
          <span><BarChart3Icon /></span>
          <div>
            <h2 id="productivity-overview-title">Productivity Overview</h2>
            <p>Focus Time (Hours)</p>
          </div>
        </div>

        <select aria-label="Activity period" value={period} onChange={(event) => onPeriodChange(event.target.value)}>
          <option>This Week</option>
          <option>Previous Week</option>
        </select>
      </div>

      <div className="productivity-chart">
        <div className="chart-scale">
          {scaleMarks.map((mark) => <span key={mark}>{formatHours(mark)}</span>)}
        </div>

        <div className="chart-area">
          <div className="chart-lines"><span /><span /><span /><span /><span /></div>
          <div className="chart-bars">
            {activity.days.map((day) => {
              const height = day.minutes === 0 ? 0 : Math.max(6, (day.hours / maxHours) * 100);
              return (
                <div className="chart-day" key={day.date}>
                  <div className="bar-container">
                    {day.isElapsed && (
                      <div
                        className="focus-bar"
                        style={{ height: `${height}%` }}
                        title={`${day.name}: ${day.hours.toFixed(1)}h`}
                      />
                    )}
                  </div>
                  <span className={day.isElapsed ? "chart-label" : "chart-label chart-label--future"}>
                    {day.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="productivity-summary">
        <div className="summary-box">
          <div className="summary-icon time"><ClockIcon /></div>
          <div className="summary-text">
            <span>Total Focus Time</span>
            <strong>{activity.totalHours.toFixed(1)}h</strong>
            <small>{period}</small>
          </div>
        </div>

        <div className="summary-box">
          <div className="summary-icon tasks"><CheckIcon /></div>
          <div className="summary-text">
            <span>Tasks Completed</span>
            <strong>{activity.completedTasks}</strong>
            <small>{period}</small>
          </div>
        </div>

        <div className="summary-box">
          <div className="summary-icon sessions"><FlameIcon /></div>
          <div className="summary-text">
            <span>Focus Sessions</span>
            <strong>{activity.totalSessions}</strong>
            <small>{period}</small>
          </div>
        </div>
      </div>
      {activity.usingSampleHistory && (
        <p className="productivity-sample-note">Sample history shown because no saved activity exists for the previous week.</p>
      )}
    </section>
  );
}

export default memo(ProductivityOverview);
