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

function ProductivityOverview({ activity, period, onPeriodChange }) {
  const maxHours = Math.max(2, Math.ceil(Math.max(0, ...activity.days.map((day) => day.hours))));
  const scaleMarks = [4, 3, 2, 1, 0].map((step) => (maxHours / 4) * step);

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
