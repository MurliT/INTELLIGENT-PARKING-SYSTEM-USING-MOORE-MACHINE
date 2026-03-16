import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ControlPanel from './components/ControlPanel';
import LiveState from './components/LiveState';
import MooreGraph from './components/state_graph/MooreGraph';
import Scene from './components/parking_simulator/Scene';
import EventLog from './components/EventLog';
import CapacityChart from './components/CapacityChart';
import styles from './App.module.css';

const API_BASE = 'http://localhost:8000';

function App() {
  const [machineState, setMachineState] = useState(null);
  const [autoMode, setAutoMode] = useState(false);
  const [trafficSpeed, setTrafficSpeed] = useState(1.5);

  const fetchState = async () => {
    try {
      const res = await axios.get(`${API_BASE}/state`);
      setMachineState(res.data);
    } catch (err) {
      console.error("Failed to fetch state", err);
    }
  };

  useEffect(() => {
    fetchState();
    const interval = setInterval(fetchState, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let timeout;
    if (autoMode) {
      const triggerRandomEvent = async () => {
        const action = Math.random() > 0.5 ? 'enter_car' : 'exit_car';
        try {
          await axios.post(`${API_BASE}/${action}`);
          await fetchState();
        } catch (e) {
          console.error(e);
        }
        
        // Base delay inversely proportional to speed
        const speedMultiplier = 1 / trafficSpeed;
        const delay = (1500 + Math.random() * 2000) * speedMultiplier;
        
        timeout = setTimeout(triggerRandomEvent, delay);
      };
      timeout = setTimeout(triggerRandomEvent, 1000 / trafficSpeed);
    }
    return () => clearTimeout(timeout);
  }, [autoMode, trafficSpeed]);

  const handleAction = async (endpoint) => {
    try {
      await axios.post(`${API_BASE}/${endpoint}`);
      await fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className={styles.appContainer}>
      <div className={styles.backgroundScene}>
        <Scene machineState={machineState} />
      </div>

      <div className={styles.uiOverlay}>
        <header className={styles.headerSection}>
          <div className={styles.titleCard}>
            <h1 className={styles.title}>
              Autonomous Parking Simulator
            </h1>
            <p className={styles.subtitle}>Moore Machine Automata</p>
          </div>
          
          <div className={styles.controlsWrapper}>
            <ControlPanel 
              onEnter={() => handleAction('enter_car')}
              onExit={() => handleAction('exit_car')}
              onReset={() => handleAction('reset')}
              autoMode={autoMode}
              toggleAuto={() => setAutoMode(!autoMode)}
              speed={trafficSpeed}
              setSpeed={setTrafficSpeed}
              disabled={!machineState}
            />
          </div>
        </header>

        <div className={styles.bottomSection}>
          <div className={styles.eventLogWrapper}>
            <EventLog history={machineState?.history} />
          </div>

          <div className={styles.statePanelWrapper}>
            {machineState && <LiveState stateData={machineState} />}
          </div>

          <div className={styles.capacityChartWrapper}>
            {machineState && <CapacityChart available={machineState.available_slots} max={5} />}
          </div>

          <div className={styles.graphPanel}>
            <div className={styles.graphHeader}>
              <h2 className={styles.graphTitle}>MOORE GRAPH VIEWER</h2>
              <div className={styles.liveIndicator}>
                <span className={`${styles.liveDot} animate-pulse-glow`}></span>
                <span className={styles.liveText}>Live</span>
              </div>
            </div>
            <div className={styles.graphContainer}>
              <MooreGraph currentState={machineState?.current_state} history={machineState?.history} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
