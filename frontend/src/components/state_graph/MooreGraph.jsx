import React, { useMemo } from 'react';
import { ReactFlow, Background, Controls, Handle, Position, MarkerType, addEdge } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import styles from './MooreGraph.module.css';

// Custom Node Component
const StateNode = ({ data }) => {
  const isIdle = data.id === 'IDLE';
  const isActive = data.isActive;
  
  return (
    <>
      <Handle type="target" position={Position.Top} style={{ background: '#555', opacity: 0 }} />
      <div 
        className={`${styles.customNode} ${isActive ? styles.nodeActive : ''} ${isIdle ? styles.nodeIdle : ''}`}
      >
        <div className={styles.nodeTitle}>{data.label.replace(/_/g, ' ')}</div>
        <div className={styles.nodeOutputs}>
          <div className={styles.outputRow}>
            <span className={styles.outputLabel}>Entry</span>
            <span className={`${styles.outputTag} ${data.gateEn === 'O' ? styles.tagOpen : styles.tagClosed}`}>
              {data.gateEn}
            </span>
          </div>
          <div className={styles.outputRow}>
            <span className={styles.outputLabel}>Exit</span>
            <span className={`${styles.outputTag} ${data.gateEx === 'O' ? styles.tagOpen : styles.tagClosed}`}>
              {data.gateEx}
            </span>
          </div>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} style={{ background: '#555', opacity: 0 }} />
      <Handle type="source" position={Position.Right} id="right" style={{ background: '#555', opacity: 0 }} />
      <Handle type="source" position={Position.Left} id="left" style={{ background: '#555', opacity: 0 }} />
      <Handle type="target" position={Position.Right} id="t-right" style={{ background: '#555', opacity: 0 }} />
      <Handle type="target" position={Position.Left} id="t-left" style={{ background: '#555', opacity: 0 }} />
    </>
  );
};

const MooreGraph = ({ currentState, history }) => {
  const nodeTypes = useMemo(() => ({ stateNode: StateNode }), []);

  // Define static geometry for nodes
  const initialNodes = [
    { id: 'IDLE', type: 'stateNode', position: { x: 250, y: 160 }, data: { id: 'IDLE', label: 'IDLE', gateEx: 'C', gateEn: 'C' } },
    { id: 'CAR_AT_ENTRY', type: 'stateNode', position: { x: 50, y: 50 }, data: { id: 'CAR_AT_ENTRY', label: 'CAR_AT_ENTRY', gateEx: 'C', gateEn: 'C' } },
    { id: 'ALLOW_ENTRY', type: 'stateNode', position: { x: 300, y: 0 }, data: { id: 'ALLOW_ENTRY', label: 'ALLOW_ENTRY', gateEx: 'C', gateEn: 'O' } },
    { id: 'PARKING_FULL', type: 'stateNode', position: { x: 100, y: 300 }, data: { id: 'PARKING_FULL', label: 'PARKING_FULL', gateEx: 'C', gateEn: 'C' } },
    { id: 'CAR_AT_EXIT', type: 'stateNode', position: { x: 450, y: 320 }, data: { id: 'CAR_AT_EXIT', label: 'CAR_AT_EXIT', gateEx: 'C', gateEn: 'C' } },
    { id: 'ALLOW_EXIT', type: 'stateNode', position: { x: 450, y: 150 }, data: { id: 'ALLOW_EXIT', label: 'ALLOW_EXIT', gateEx: 'O', gateEn: 'C' } }
  ];

  // Define static edges connecting states
  const initialEdges = [
    { id: 'e1', source: 'IDLE', target: 'CAR_AT_ENTRY', label: 'arrives_entry', sourceHandle: 'left', targetHandle: 't-right' },
    { id: 'e2', source: 'CAR_AT_ENTRY', target: 'ALLOW_ENTRY', label: 'ticket_taken', sourceHandle: 'right', targetHandle: 't-left' },
    { id: 'e3', source: 'CAR_AT_ENTRY', target: 'IDLE', label: 'leaves', sourceHandle: 'right', targetHandle: 't-left' }, // Fallback
    { id: 'e4', source: 'ALLOW_ENTRY', target: 'IDLE', label: 'enters' },
    { id: 'e5', source: 'PARKING_FULL', target: 'IDLE', label: 'leaves' },
    { id: 'e6', source: 'IDLE', target: 'CAR_AT_EXIT', label: 'arrives_exit', sourceHandle: 'right', targetHandle: 't-left' },
    { id: 'e7', source: 'CAR_AT_EXIT', target: 'ALLOW_EXIT', label: 'paid' },
    { id: 'e8', source: 'ALLOW_EXIT', target: 'IDLE', label: 'exits', sourceHandle: 'left', targetHandle: 't-right' },
    { id: 'e9', source: 'IDLE', target: 'PARKING_FULL', label: 'arrives (full)'}
  ];

  // Dynamically update nodes to show active state
  const nodes = initialNodes.map(n => ({
    ...n,
    data: { ...n.data, isActive: n.id === currentState }
  }));

  // Create edges with default styling
  const edges = initialEdges.map(e => {
    // Determine last transition based on history to animate the edge
    let isLastTransition = false;
    if (history && history.length >= 2) {
      const lastSrc = history[history.length - 2];
      const lastDst = history[history.length - 1];
      if (e.source === lastSrc && e.target === lastDst) {
        isLastTransition = true;
      }
    }

    return {
      ...e,
      animated: isLastTransition,
      type: 'smoothstep',
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 15,
        height: 15,
        color: isLastTransition ? '#38bdf8' : '#475569',
      },
      style: {
        stroke: isLastTransition ? '#38bdf8' : '#475569',
        strokeWidth: isLastTransition ? 3 : 2,
        opacity: isLastTransition ? 1 : 0.6,
      },
      labelStyle: {
        fill: '#94a3b8',
        fontWeight: 600,
        fontSize: 10,
        fontFamily: 'monospace'
      },
      labelBgStyle: {
        fill: 'rgba(15, 23, 42, 0.8)',
        rx: 4,
        ry: 4
      }
    };
  });

  return (
    <div className={styles.reactFlowWrapper}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.5}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#1e293b" gap={20} size={1} />
        <Controls 
          style={{ 
            button: { backgroundColor: 'rgba(30, 41, 59, 0.8)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' } 
          }} 
        />
      </ReactFlow>
    </div>
  );
};

export default MooreGraph;
