import React, { useEffect, useRef } from 'react';
import { Terminal } from 'lucide-react';
import styles from './EventLog.module.css';

const EventLog = ({ history }) => {
  const logRef = useRef(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [history]);

  return (
    <div className={styles.logContainer}>
      <div className={styles.logHeader}>
        <h2 className={styles.logTitle}>
          <Terminal size={14} /> 
          TRANSITION LOG
        </h2>
      </div>
      <div className={styles.logList} ref={logRef}>
        {history && history.map((state, index) => {
          if (index === 0) {
            return (
              <div key={index} className={styles.logEntry}>
                <span className={styles.logIdx}>[0]</span>
                <span className={styles.logEvent}>Started at {state}</span>
              </div>
            );
          }
          return (
            <div key={index} className={styles.logEntry}>
              <span className={styles.logIdx}>[{index}]</span>
              <span className={styles.logEvent}>
                 <span style={{ color: '#94a3b8' }}>{history[index - 1]}</span> 
                 {' → '} 
                 <span style={{ color: '#a78bfa' }}>{state}</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EventLog;
