import React, { useState } from 'react';

export default function ListenerModal({ show, onClose, onSave }) {
  const [model, setModel] = useState('Lead');
  const [conditions, setConditions] = useState([{ field: '', operator: '=', value: '' }]);
  const [logic, setLogic] = useState('AND');

  const addCondition = () => {
    setConditions([...conditions, { field: '', operator: '=', value: '' }]);
  };

  const handleSave = () => {
    onSave({ model, conditions, logic });
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded shadow-lg w-full max-w-lg">
        <h3 className="text-lg font-semibold mb-4">Define Trigger Conditions</h3>

        <div className="mb-4">
          <label className="block text-sm font-medium">Model</label>
          <select value={model} onChange={(e) => setModel(e.target.value)} className="w-full p-2 border rounded">
            <option>Lead</option>
            <option>Ticket</option>
            <option>User</option>
          </select>
        </div>

        {conditions.map((c, i) => (
          <div key={i} className="flex gap-2 mb-2">
            <input placeholder="Field" value={c.field} onChange={(e) => {
              const updated = [...conditions];
              updated[i].field = e.target.value;
              setConditions(updated);
            }} className="w-1/3 p-2 border rounded" />
            <select value={c.operator} onChange={(e) => {
              const updated = [...conditions];
              updated[i].operator = e.target.value;
              setConditions(updated);
            }} className="w-1/4 p-2 border rounded">
              <option>=</option>
              <option>!=</option>
              <option>&gt;</option>
              <option>&lt;</option>
            </select>
            <input placeholder="Value" value={c.value} onChange={(e) => {
              const updated = [...conditions];
              updated[i].value = e.target.value;
              setConditions(updated);
            }} className="w-1/3 p-2 border rounded" />
          </div>
        ))}

        <div className="mb-4">
          <button onClick={addCondition} className="text-sm text-blue-600">+ Add Condition</button>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium">Condition Logic</label>
          <select value={logic} onChange={(e) => setLogic(e.target.value)} className="w-full p-2 border rounded">
            <option value="AND">AND</option>
            <option value="OR">OR</option>
          </select>
        </div>

        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Cancel</button>
          <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded">Save</button>
        </div>
      </div>
    </div>
  );
}
