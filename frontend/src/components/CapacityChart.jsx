import React from 'react';
import styles from './CapacityChart.module.css';

const CapacityChart = ({ available, max = 5 }) => {
  const occupied = max - available;
  const percentage = (occupied / max) * 100;
  
  // SVG Math map
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  let colorClass = styles.colorGreen;
  if (percentage >= 80) colorClass = styles.colorRed;
  else if (percentage >= 50) colorClass = styles.colorYellow;

  return (
    <div className={styles.capacityContainer}>
      <div className={styles.title}>Occupancy</div>
      
      <div className={styles.ringWrapper}>
        <svg className={styles.svgRing} viewBox="0 0 100 100">
          <circle 
            className={styles.ringBackground} 
            cx="50" cy="50" r={radius} 
          />
          <circle 
            className={`${styles.ringProgress} ${colorClass}`} 
            cx="50" cy="50" r={radius} 
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
          />
        </svg>
        
        <div className={styles.centerText}>
          <span className={styles.count}>{occupied}</span>
          <span className={styles.max}>/ {max}</span>
        </div>
      </div>
    </div>
  );
};

export default CapacityChart;
