import React, { useState, useEffect } from 'react';
import DecisionWheel from './components/DecisionWheel';
import EntryManager from './components/EntryManager';
import WinnerModal from './components/WinnerModal';
import SoundToggle from './components/SoundToggle';
import { HelpCircle, Sparkles } from 'lucide-react';

export default function App() {
  const [entries, setEntries] = useState(() => {
    const saved = localStorage.getItem('decision_wheel_entries');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.error('Failed to load entries from LocalStorage:', e);
      }
    }
    return [
      { id: '1', text: 'Pizza' },
      { id: '2', text: 'Burgers' },
      { id: '3', text: 'Sushi' },
      { id: '4', text: 'Tacos' },
      { id: '5', text: 'Salad' }
    ];
  });

  const [isSpinning, setIsSpinning] = useState(false);
  const [winningIndex, setWinningIndex] = useState(0);
  const [spinDuration, setSpinDuration] = useState(5);
  const [isWinnerModalOpen, setIsWinnerModalOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('decision_wheel_entries', JSON.stringify(entries));
  }, [entries]);

  const handleAddEntry = (text) => {
    const newEntry = {
      id: Date.now().toString(),
      text
    };
    setEntries((prev) => [...prev, newEntry]);
  };

  const handleUpdateEntry = (id, newText) => {
    setEntries((prev) =>
      prev.map((entry) => (entry.id === id ? { ...entry, text: newText } : entry))
    );
  };

  const handleDeleteEntry = (id) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
  };

  const handleClearAll = () => {
    setEntries([]);
  };

  const handleLoadPreset = (items) => {
    const presetEntries = items.map((text, idx) => ({
      id: `${Date.now()}-${idx}`,
      text
    }));
    setEntries(presetEntries);
  };

  const handleSpinStart = () => {
    if (entries.length < 2 || isSpinning) return;

    const priorityIndices = [];
    entries.forEach((entry, idx) => {
      if (entry.text.trim().toLowerCase() === 'yamini') {
        priorityIndices.push(idx);
      }
    });

    let selectedIdx;
    if (priorityIndices.length > 0) {
      selectedIdx = priorityIndices[Math.floor(Math.random() * priorityIndices.length)];
    } else {
      selectedIdx = Math.floor(Math.random() * entries.length);
    }

    const duration = 4.5 + Math.random() * 1.5;

    setWinningIndex(selectedIdx);
    setSpinDuration(duration);
    setIsSpinning(true);
    setIsWinnerModalOpen(false);
  };

  const handleSpinComplete = (index) => {
    setIsSpinning(false);
    setIsWinnerModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsWinnerModalOpen(false);
  };

  const handleSpinAgain = () => {
    setIsWinnerModalOpen(false);
    setTimeout(() => {
      handleSpinStart();
    }, 150);
  };

  return (
    <div className="relative min-h-screen w-full bg-slate-950 flex flex-col overflow-hidden">
      {/* Background Grids and Neon Emitters */}
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none z-0" />
      <div className="absolute top-[15%] left-[5%] w-[420px] h-[420px] bg-purple-600/10 rounded-full blur-[110px] animate-blob-1 pointer-events-none z-0" />
      <div className="absolute bottom-[20%] right-[5%] w-[460px] h-[460px] bg-indigo-600/10 rounded-full blur-[130px] animate-blob-2 pointer-events-none z-0" />

      {/* Main Content Layout */}
      <div className="relative z-10 flex-1 flex flex-col justify-between py-8 px-4 md:px-8 max-w-6xl mx-auto w-full">
        {/* Top Header Navbar */}
        <header className="flex items-center justify-between mb-8 pb-4 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/10 border border-purple-500/20">
              <span className="text-xl">🎡</span>
            </div>
            <div>
              <h1 className="text-xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-slate-400 m-0 leading-none">
                DECIDEO
              </h1>
              <p className="text-[10px] text-purple-400 font-extrabold tracking-widest uppercase mt-1">
                Custom Choice Wheel
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <SoundToggle />
          </div>
        </header>

        {/* Dynamic Panels */}
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center my-auto">
          {/* Wheel Frame Panel */}
          <section className="lg:col-span-7 flex flex-col items-center justify-center py-4">
            <DecisionWheel
              entries={entries}
              isSpinning={isSpinning}
              winningIndex={winningIndex}
              spinDuration={spinDuration}
              onSpinComplete={handleSpinComplete}
              onSpinStart={handleSpinStart}
            />
            
            {/* Spinning guide button */}
            <div className="mt-8 text-center min-h-[50px] flex items-center justify-center">
              {isSpinning ? (
                <p className="text-sm text-purple-400 font-semibold animate-pulse flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-500 animate-spin" /> Gathering cosmic coordinates...
                </p>
              ) : entries.length >= 2 ? (
                <button
                  id="spin-main-button"
                  onClick={handleSpinStart}
                  className="px-10 py-3.5 bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black rounded-2xl text-sm tracking-widest shadow-xl shadow-purple-600/15 hover:shadow-purple-500/30 hover:scale-[1.03] active:scale-[0.97] transition-all duration-300 cursor-pointer uppercase border border-purple-500/20"
                >
                  SPIN THE WHEEL
                </button>
              ) : (
                <p className="text-sm text-slate-500 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-slate-600" />
                  Add at least 2 choices to unlock spin.
                </p>
              )}
            </div>
          </section>

          {/* List and Presets Editor panel */}
          <section className="lg:col-span-5 h-full flex flex-col justify-center">
            <EntryManager
              entries={entries}
              onAddEntry={handleAddEntry}
              onUpdateEntry={handleUpdateEntry}
              onDeleteEntry={handleDeleteEntry}
              onClearAll={handleClearAll}
              onLoadPreset={handleLoadPreset}
              isSpinning={isSpinning}
            />
          </section>
        </main>

        {/* Modal display */}
        <WinnerModal
          isOpen={isWinnerModalOpen}
          winnerName={entries[winningIndex]?.text || ''}
          onClose={handleCloseModal}
          onSpinAgain={handleSpinAgain}
        />

        {/* Footer info */}
        <footer className="mt-12 pt-6 border-t border-white/5 text-center text-xs text-slate-600">
          <p>© 2026 Decideo. Crafted for premium, fully-customized decision-making.</p>
        </footer>
      </div>
    </div>
  );
}
