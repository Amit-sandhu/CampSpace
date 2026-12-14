import { useNavigate } from 'react-router-dom';
import { LayoutGridIcon, ArrowRightIcon } from '../common/Icons';
import './QuickTools.css';

export default function QuickTools() {
  const navigate = useNavigate();

  return (
    <section className="quick-tools-card" aria-labelledby="quick-tools-title">
      <div className="quick-tools-header">
        <div className="quick-tools-header-icon"><LayoutGridIcon /></div>
        <div>
          <h2 id="quick-tools-title">Quick Tools</h2>
          <p>Open your workspace</p>
        </div>
      </div>

      <button type="button" className="quick-tool" onClick={() => navigate('/workspace')}>
        <div className="quick-tool-icon workspace"><LayoutGridIcon /></div>
        <div className="quick-tool-content">
          <strong>Workspace</strong>
          <span>Open Task Manager and GitHub Explorer</span>
        </div>
        <span className="quick-tool-arrow"><ArrowRightIcon /></span>
      </button>
    </section>
  );
}
