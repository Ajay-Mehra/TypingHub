import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUsers, faClipboardCheck, faLandmark, faGraduationCap } from '@fortawesome/free-solid-svg-icons';
import { PLATFORM_METRICS_DATA } from '../../data/platformMetrics';
import './PlatformMetrics.css';

const ICONS = [faUsers, faClipboardCheck, faLandmark, faGraduationCap];
const COLORS = ['kpi-blue', 'kpi-green', 'kpi-orange', 'kpi-purple'];

export default function PlatformMetrics() {
  return (
    <div className="platform-metrics-wrapper" suppressHydrationWarning>
      <div className="master-kpi-grid" suppressHydrationWarning>
        {PLATFORM_METRICS_DATA.map((metric, idx) => (
          <div className={`kpi-card ${COLORS[idx % COLORS.length]}`} key={metric.label} suppressHydrationWarning>
            <div className="kpi-icon-tile">
              <FontAwesomeIcon icon={ICONS[idx % ICONS.length]} aria-hidden="true" />
            </div>
            <div className="kpi-body" suppressHydrationWarning>
              <span className="kpi-label">{metric.label}</span>
              <div className="kpi-value">{metric.value}</div>
              <span className="kpi-sub">{metric.subtext}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
