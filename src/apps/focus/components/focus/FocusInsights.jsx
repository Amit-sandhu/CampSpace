import { memo } from "react";
import { useDailyTip } from "../../hooks/useDailyTip";
import {
  SparklesIcon,
  TrendingUpIcon,
  StarIcon,
  TargetIcon,
} from "../common/Icons";
import "./FocusInsights.css";

function FocusInsights({ activity, period }) {
  const { tip, loading, error, refreshTip } = useDailyTip();
  const longest = activity.longestSession;
  const periodLabel = period.toLowerCase();

  return (
    <section className="insights-card" aria-labelledby="focus-insights-title">
      <div className="insights-header">
        <div className="insights-header-icon"><SparklesIcon /></div>
        <div>
          <h2 id="focus-insights-title">Focus Insights</h2>
          <p>Based on {periodLabel}'s activity</p>
        </div>
      </div>

      <div className="insight-item">
        <div className="insight-icon green"><TrendingUpIcon /></div>
        <div>
          <h3>{activity.completedTasks > 0 ? `${activity.completedTasks} task${activity.completedTasks === 1 ? "" : "s"} completed` : "No completed tasks yet"}</h3>
          <p>{activity.completedTasks > 0 ? `Tasks completed during ${periodLabel}.` : `Completed tasks will appear here for ${periodLabel}.`}</p>
        </div>
      </div>

      <div className="insight-item">
        <div className="insight-icon yellow"><StarIcon /></div>
        <div>
          <h3>Longest focus session</h3>
          <p>{longest ? `${longest.duration} minutes during ${periodLabel}.` : `No focus sessions recorded for ${periodLabel}.`}</p>
        </div>
      </div>

      <div className="insight-item">
        <div className="insight-icon red"><TargetIcon /></div>
        <div>
          <h3>{activity.activeDays > 0 ? `Focused on ${activity.activeDays} day${activity.activeDays === 1 ? "" : "s"}` : "Build a focus routine"}</h3>
          <p>{activity.activeDays > 0 ? `You recorded sessions on ${activity.activeDays} of 7 days ${periodLabel}.` : `Your recorded focus days for ${periodLabel} will appear here.`}</p>
        </div>
      </div>

      <div className="insight-item">
        <div className="insight-icon green"><SparklesIcon /></div>
        <div>
          <h3>Daily Focus Tip</h3>
          <p>{loading ? "Loading a focus tip…" : error || tip || "Stay focused and keep making progress."}</p>
          <button type="button" className="insight-refresh" onClick={refreshTip} disabled={loading}>
            {loading ? "Loading…" : "Refresh tip"}
          </button>
        </div>
      </div>
    </section>
  );
}

export default memo(FocusInsights);
