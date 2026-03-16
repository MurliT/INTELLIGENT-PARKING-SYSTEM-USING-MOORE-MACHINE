import React from 'react';
import { Activity, Car, Hash, MessageSquare } from 'lucide-react';
import styles from './LiveState.module.css';

const LiveState = ({ stateData }) => {
  const { current_state, output, available_slots, history } = stateData;
  const lastEvent = history?.length > 1 ? `${history[history.length - 2]} → ${current_state}` : 'Started';

  return (
    <div className={styles.liveStatePanel}>
      <div className={styles.stateHeader}>
        <div className={`${styles.iconWrapper} ${styles.iconBlue}`}>
          <Activity size={24} />
        </div>
        <div>
          <h2 className={styles.stateLabel}>Current State ($Q$)</h2>
          <div className={styles.stateValue}>{current_state}</div>
        </div>
      </div>

      <div className={styles.gridStats}>
        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <Car size={16} />
            <span className={styles.statTitle}>Slots</span>
          </div>
          <div className={`${styles.slotsValue} ${available_slots === 0 ? styles.slotsRed : styles.slotsGreen}`}>
            {available_slots} / 5
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <Hash size={16} />
            <span className={styles.statTitle}>History</span>
          </div>
          <div className={styles.historyValue} title={lastEvent}>
            {lastEvent}
          </div>
        </div>
      </div>

      <div className={styles.outputSection}>
        <div className={styles.outputHeader}>
          <MessageSquare size={16} />
          <span className={styles.outputTitle}>Output Signal ($\lambda$)</span>
        </div>
        <div className={styles.outputContent}>
          <div className={styles.outputRow}>
            <span className={styles.outputLabel}>Entry Gate:</span>
            <span className={`${styles.badge} ${output?.entry_gate === 'open' ? styles.badgeGreen : styles.badgeRed}`}>
              {output?.entry_gate?.toUpperCase() || 'CLOSED'}
            </span>
          </div>
          <div className={styles.outputRow}>
            <span className={styles.outputLabel}>Exit Gate:</span>
            <span className={`${styles.badge} ${output?.exit_gate === 'open' ? styles.badgeGreen : styles.badgeRed}`}>
              {output?.exit_gate?.toUpperCase() || 'CLOSED'}
            </span>
          </div>
          <div className={styles.outputMessageRow}>
            <span className={styles.outputLabel}>Message:</span>
            <span className={styles.outputMessage}>"{output?.message || '-'}"</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveState;
