import React, { useState } from 'react';
import { Plus, Trash2, Edit2, Check, X, RefreshCw, Sparkles } from 'lucide-react';

export default function EntryManager({
  entries,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onClearAll,
  onLoadPreset,
  isSpinning
}) {
  const [newText, setNewText] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanText = newText.trim();
    if (!cleanText) return;
    
    onAddEntry(cleanText);
    setNewText('');
  };

  const startEditing = (id, text) => {
    setEditingId(id);
    setEditingText(text);
  };

  const saveEdit = (id) => {
    const cleanText = editingText.trim();
    if (cleanText) {
      onUpdateEntry(id, cleanText);
    }
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const presets = [
    { name: 'Yes/No', items: ['Yes', 'No'] },
    { name: 'Dinner Choices', items: ['Pizza', 'Burgers', 'Sushi', 'Tacos', 'Salad', 'Pasta'] },
    { name: '1-6 Dice', items: ['1', '2', '3', '4', '5', '6'] },
    { name: 'Secret Priority', items: ['Alice', 'Bob', 'Yamini', 'Charlie', 'Daisy'] }
  ];

  return (
    <div className="w-full glass-panel rounded-2xl p-6 flex flex-col h-full shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-400" />
          Wheel Choices
        </h2>
        <span className="text-xs bg-purple-500/20 text-purple-300 font-semibold px-2.5 py-1 rounded-full border border-purple-500/20">
          {entries.length} {entries.length === 1 ? 'option' : 'options'}
        </span>
      </div>

      {/* Add New Entry Form */}
      <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
        <input
          id="add-entry-input"
          type="text"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="Type an option..."
          maxLength={30}
          disabled={isSpinning}
          className="flex-1 px-4 py-2 rounded-xl bg-slate-900/60 border border-slate-700/80 focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 text-white placeholder-slate-500 text-sm focus:outline-none transition disabled:opacity-50"
        />
        <button
          id="add-entry-button"
          type="submit"
          disabled={isSpinning || !newText.trim()}
          className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold rounded-xl text-sm transition-all duration-200 hover:shadow-lg hover:shadow-purple-500/10 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add
        </button>
      </form>

      {/* Entries List Container */}
      <div className="flex-1 overflow-y-auto pr-1 min-h-[200px] max-h-[300px] custom-scrollbar mb-4 space-y-2">
        {entries.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 text-sm py-12 text-center">
            <p className="font-medium">No options added yet.</p>
            <p className="text-xs text-slate-600 mt-1">Enter choices above or load a preset below.</p>
          </div>
        ) : (
          entries.map((entry) => (
            <div
              key={entry.id}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-800/80 hover:border-slate-700/80 transition-all duration-200 group"
            >
              {editingId === entry.id ? (
                // Inline Editing Mode
                <div className="flex-1 flex items-center gap-1.5">
                  <input
                    id={`edit-input-${entry.id}`}
                    type="text"
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    maxLength={30}
                    autoFocus
                    className="flex-1 px-3 py-1 text-sm bg-slate-950 border border-purple-500/60 focus:outline-none rounded-lg text-white"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEdit(entry.id);
                      if (e.key === 'Escape') cancelEdit();
                    }}
                  />
                  <button
                    id={`save-edit-${entry.id}`}
                    onClick={() => saveEdit(entry.id)}
                    className="p-1 text-green-400 hover:bg-green-500/10 rounded transition cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    id={`cancel-edit-${entry.id}`}
                    onClick={cancelEdit}
                    className="p-1 text-slate-400 hover:bg-slate-500/10 rounded transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                // Standard Mode
                <>
                  <span className="flex-1 text-sm text-slate-200 font-medium truncate">
                    {entry.text}
                  </span>
                  <div className="flex items-center gap-1 opacity-80 md:opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button
                      id={`edit-button-${entry.id}`}
                      onClick={() => startEditing(entry.id, entry.text)}
                      disabled={isSpinning}
                      className="p-1.5 text-slate-400 hover:text-purple-400 hover:bg-purple-500/10 rounded-lg transition disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      title="Edit Option"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      id={`delete-button-${entry.id}`}
                      onClick={() => onDeleteEntry(entry.id)}
                      disabled={isSpinning}
                      className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      title="Delete Option"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>

      {/* Preset and Action Controls */}
      <div className="border-t border-slate-800/80 pt-4 mt-auto">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Quick Presets</span>
          {entries.length > 0 && (
            <button
              id="clear-all-button"
              type="button"
              disabled={isSpinning}
              onClick={onClearAll}
              className="text-xs text-red-400 hover:text-red-300 transition cursor-pointer disabled:opacity-30 flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" /> Clear All
            </button>
          )}
        </div>
        
        {/* Preset Badges */}
        <div className="flex flex-wrap gap-2">
          {presets.map((preset) => (
            <button
              key={preset.name}
              id={`preset-${preset.name.toLowerCase().replace(/\s+/g, '-')}`}
              type="button"
              disabled={isSpinning}
              onClick={() => onLoadPreset(preset.items)}
              className="px-2.5 py-1 text-xs font-medium bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 rounded-lg transition cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
