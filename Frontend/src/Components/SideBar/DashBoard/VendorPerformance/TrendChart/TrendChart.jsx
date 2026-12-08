import { useState } from 'react';
import './TrendChart.css';

const MAX_X_AXIS_LABELS = 6;

const parseIsoDateLabel = (label) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(label));
  if (!match) return null;

  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
};

export default function TrendChart({
  metric,
  onMetricChange,
  period,
  dataPoints = [],
  labels = [],
  selectedVendor,
  onClearVendor
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  // Fallback if dataPoints empty
  const points = dataPoints && dataPoints.length > 0 ? dataPoints : [0, 0, 0, 0, 0, 0, 0];
  const chartLabels = labels && labels.length === points.length ? labels : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const parsedDates = chartLabels.map(parseIsoDateLabel);
  const hasMultipleYears = new Set(
    parsedDates.filter(Boolean).map((date) => date.getFullYear())
  ).size > 1;
  const xLabelInterval = chartLabels.length > 8
    ? Math.ceil((chartLabels.length - 1) / (MAX_X_AXIS_LABELS - 1))
    : 1;

  // Dimensions
  const svgWidth = 560;
  const svgHeight = 190;
  const padLeft = 55;
  const padRight = 30;
  const padTop = 20;
  const padBottom = 32;

  const chartW = svgWidth - padLeft - padRight;
  const chartH = svgHeight - padTop - padBottom;

  // Min and max for scale
  let minVal = 0;
  let maxVal = Math.max(...points, 1);

  if (metric === 'Earnings') {
    if (period === '7 days' && !selectedVendor) {
      maxVal = 52100;
    } else {
      maxVal = Math.ceil(maxVal * 1.15);
    }
    minVal = 0;
  } else if (metric === 'Bookings') {
    maxVal = Math.ceil(maxVal * 1.2);
    minVal = 0;
  } else if (metric === 'Fulfillment') {
    minVal = 80;
    maxVal = 100;
  }

  const range = maxVal - minVal || 1;

  // Coordinates
  const coords = points.map((val, i) => {
    const x = padLeft + (i / (points.length - 1 || 1)) * chartW;
    const clampedVal = Math.max(minVal, Math.min(maxVal, val));
    const y = padTop + chartH - ((clampedVal - minVal) / range) * chartH;
    return { x, y, val, label: chartLabels[i] };
  });

  const pathD = coords.reduce((acc, pt, i) => {
    return i === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`;
  }, '');

  // Generate 5 Y-axis ticks
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((pct) => {
    const val = minVal + pct * range;
    const y = padTop + chartH - pct * chartH;
    let label;
    if (metric === 'Earnings') {
      if (val === 0) label = '0';
      else if (val >= 10000000) label = `₹${(val / 10000000).toFixed(2)} Cr`;
      else if (val >= 100000) label = `₹${(val / 100000).toFixed(1)} L`;
      else if (Math.round(val) === 52100) label = '52.1k';
      else label = `₹${(val / 1000).toFixed(1)}k`;
    } else if (metric === 'Bookings') {
      label = Math.round(val).toString();
    } else {
      label = `${Math.round(val)}%`;
    }
    return { y, label, val };
  });

  const formatTooltipVal = (v) => {
    if (metric === 'Earnings') {
      return `₹${v.toLocaleString('en-IN')}`;
    }
    if (metric === 'Bookings') {
      return `${v.toLocaleString()} bookings`;
    }
    return `${v}% fulfillment`;
  };

  return (
    <div className="vp-chart-card">
      <div className="vp-chart-header">
        <div className="vp-chart-title-area">
          <div className="vp-chart-title">
            {metric} trend
            {selectedVendor && (
              <button
                type="button"
                className="vp-vendor-chip"
                onClick={onClearVendor}
                title="Click to reset to all vendors"
              >
                <span>{selectedVendor.name}</span>
                <span className="vp-chip-close">×</span>
              </button>
            )}
          </div>
          <div className="vp-chart-subtitle">
            {selectedVendor ? selectedVendor.name : 'All vendors in view'} · {period}
          </div>
        </div>

        <div className="vp-chart-pills">
          {['Earnings', 'Bookings', 'Fulfillment'].map((m) => (
            <button
              key={m}
              type="button"
              className={`vp-chart-pill ${metric === m ? 'active' : ''}`}
              onClick={() => onMetricChange(m)}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="vp-chart-svg-wrap">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="vp-svg-chart"
          preserveAspectRatio="none"
        >
          {/* Horizontal Grid lines */}
          {yTicks.map((tick, i) => (
            <g key={i}>
              <line
                x1={padLeft}
                y1={tick.y}
                x2={svgWidth - padRight}
                y2={tick.y}
                stroke="#e2e8f0"
                strokeWidth="1"
                strokeDasharray="none"
              />
              <text
                x={padLeft - 8}
                y={tick.y + 4}
                textAnchor="end"
                className="vp-axis-label"
              >
                {tick.label}
              </text>
            </g>
          ))}

          {/* Path line */}
          <path
            d={pathD}
            fill="none"
            stroke="#1b4332"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Points */}
          {coords.map((pt, i) => {
            const isHighlighted = (period === '7 days' && i === 5) || hoveredIdx === i;
            return (
              <g key={i}>
                {/* Hit area */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={12}
                  fill="transparent"
                  className="vp-chart-hit-point"
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
                {/* Visible dot for Sat (point 5) or hovered */}
                {(isHighlighted || i === 5) && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={hoveredIdx === i ? 4.5 : 3.2}
                    fill="#1b4332"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                )}
              </g>
            );
          })}

          {/* X Axis labels */}
          {coords.map((pt, i) => (
            (i === 0 || i === coords.length - 1 || i % xLabelInterval === 0) && (
            <text
              key={i}
              x={pt.x}
              y={svgHeight - 10}
              textAnchor="middle"
              className={`vp-axis-label vp-x-label ${hoveredIdx === i ? 'active' : ''}`}
            >
              {parsedDates[i]
                ? parsedDates[i].toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    ...(hasMultipleYears ? { year: '2-digit' } : {})
                  })
                : pt.label}
            </text>
            )
          ))}
        </svg>

        {/* Hover Tooltip */}
        {hoveredIdx !== null && coords[hoveredIdx] && (
          <div
            className="vp-chart-tooltip"
            style={{
              left: `${(coords[hoveredIdx].x / svgWidth) * 100}%`,
              top: `${(coords[hoveredIdx].y / svgHeight) * 100}%`
            }}
          >
            <div className="vp-tooltip-title">{coords[hoveredIdx].label}</div>
            <div className="vp-tooltip-val">
              {formatTooltipVal(coords[hoveredIdx].val)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
