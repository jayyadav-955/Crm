// resources/js/Pages/Automation/FlowBuilder.jsx

import React, { useState, useCallback } from 'react';
import { ReactFlow, addEdge, MiniMap, Controls, Background, useNodesState, useEdgesState } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { router } from '@inertiajs/react';
import TriggerModal from './modals/TriggerModal';
import ListenerModal from './modals/ListenerModal';

export default function FlowBuilder({ modelType, triggerEvent }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [name, setName] = useState('');

  const [showTriggerModal, setShowTriggerModal] = useState(false);
  const [showListenerModal, setShowListenerModal] = useState(false);

  const onConnect = useCallback((params) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  const addNode = (type, label, data = {}) => {
    const id = `${type}-${Date.now()}`;
    const newNode = {
      id,
      type: 'default',
      position: { x: Math.random() * 250, y: Math.random() * 250 },
      data: { label, ...data },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  const saveFlow = () => {
    router.post('/automation-flows', {
      name,
      model_type: modelType,
      trigger_event: triggerEvent,
      json_flow_data: { nodes, edges },
    });
  };

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Automation Flow Builder</h2>

      <input
        className="border p-2 mb-2 w-full"
        placeholder="Flow Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <div className="flex gap-2 mb-4">
        <button onClick={() => setShowTriggerModal(true)} className="bg-blue-600 text-white px-3 py-1 rounded">
          + Trigger
        </button>
        <button onClick={() => setShowListenerModal(true)} className="bg-indigo-600 text-white px-3 py-1 rounded">
          + Listener
        </button>
        <button onClick={() => addNode('change_stage', 'Change Stage', { stage: 'new_stage' })} className="bg-green-600 text-white px-3 py-1 rounded">
          + Change Stage
        </button>
      </div>

      <div className="h-[500px] border rounded-lg">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
        >
          <MiniMap />
          <Controls />
          <Background />
        </ReactFlow>
      </div>

      <button onClick={saveFlow} className="mt-4 bg-black text-white px-4 py-2 rounded">
        Save Flow
      </button>

      {/* Modals */}
      <TriggerModal
        show={showTriggerModal}
        onClose={() => setShowTriggerModal(false)}
        onSave={(data) => {
          addNode('trigger', `Trigger: ${data.model}`, data);
          setShowTriggerModal(false);
        }}
      />

      <ListenerModal
        show={showListenerModal}
        onClose={() => setShowListenerModal(false)}
        onSave={(data) => {
          addNode('listener', `Listener: ${data.listenTo}`, data);
          setShowListenerModal(false);
        }}
      />
    </div>
  );
}
