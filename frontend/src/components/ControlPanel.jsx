import React from 'react';
import { Play, Square, LogIn, LogOut, RotateCcw } from 'lucide-react';
import styles from './ControlPanel.module.css';

const ControlPanel = ({ onEnter, onExit, onReset, autoMode, toggleAuto, disabled, speed, setSpeed }) => {
  return (
    <div className={`${styles.controlPanel} glass-panel`}>
      <button 
        onClick={onEnter} 
        disabled={disabled}
        className={`${styles.btn} ${styles.btnEnter}`}
      >
        <LogIn size={18} /> Enter Car
      </button>
      
      <button 
        onClick={onExit} 
        disabled={disabled}
        className={`${styles.btn} ${styles.btnExit}`}
      >
        <LogOut size={18} /> Exit Car
      </button>

      <div className={styles.divider} />

      <button 
        onClick={toggleAuto} 
        disabled={disabled}
        className={`${styles.btn} ${autoMode ? styles.btnAutoActive : styles.btnAutoInactive}`}
      >
        {autoMode ? <Square size={18} /> : <Play size={18} />}
        {autoMode ? 'Stop Auto' : 'Auto Traffic'}
      </button>

      <div className={styles.speedControlWrapper}>
        <span className={styles.speedLabel}>Speed</span>
        <input 
          type="range" 
          min="0.5" 
          max="3" 
          step="0.5" 
          value={speed} 
          onChange={(e) => setSpeed(parseFloat(e.target.value))}
          className={styles.slider}
          disabled={!autoMode}
          style={{ opacity: autoMode ? 1 : 0.5 }}
        />
      </div>

      <div className={styles.divider} />
      
      <button 
        onClick={onReset} 
        disabled={disabled}
        className={`${styles.btn} ${styles.btnReset}`}
      >
        <RotateCcw size={18} /> Reset
      </button>
    </div>
  );
};

export default ControlPanel;
