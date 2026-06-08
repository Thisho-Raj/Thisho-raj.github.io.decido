import React, { useEffect } from 'react';
import { Sparkles, Trophy, RotateCw, X } from 'lucide-react';
import Confetti from './Confetti';
import { playWinnerSound } from '../utils/audio';

export default function WinnerModal({ isOpen, winnerName, onClose, onSpinAgain }) {
  // Play celebration sound when modal opens
  useEffect(() => {
    if (isOpen) {
      playWinnerSound();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <>
      {/* Confetti Overlay */}
      <Confetti active={isOpen} />

      {/* Modal Dialog Backdrop */}
      <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
        {/* Semi-transparent dark blur */}
        <div 
          className="absolute inset-0 bg-slate-950/80 backdrop-blur-md transition-opacity duration-300"
          onClick={onClose}
        />

        {/* Modal Card content */}
        <div 
          className="relative w-full max-w-md bg-slate-900/90 border border-slate-700/60 rounded-3xl p-8 text-center shadow-2xl winner-glow transform transition-all duration-300 scale-100 z-50 overflow-hidden"
          style={{
            animation: 'scaleIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)'
          }}
        >
          {/* Subtle background glow */}
          <div className="absolute -top-20 -left-20 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Close Button */}
          <button
            id="close-modal-button"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-800 rounded-full transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Trophy Header Icon */}
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center shadow-lg shadow-amber-500/20 mb-6 animate-bounce">
            <Trophy className="w-9 h-9 text-slate-950 stroke-[2]" />
          </div>

          <span className="text-xs font-bold text-amber-400 tracking-widest uppercase flex items-center justify-center gap-1.5 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Decision Made
          </span>

          <h3 className="text-2xl font-extrabold tracking-tight text-white mb-4">
            We Have a Winner!
          </h3>

          {/* Winner Text Display Panel */}
          <div className="my-6 px-6 py-5 bg-slate-950/80 border border-slate-800 rounded-2xl">
            <p className="text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-amber-300 break-words leading-tight">
              {winnerName}
            </p>
          </div>

          {/* Footer Action Buttons */}
          <div className="flex gap-3 mt-6">
            <button
              id="modal-close-button"
              type="button"
              onClick={onClose}
              className="flex-1 px-5 py-3 bg-slate-800 hover:bg-slate-700/80 text-slate-200 font-semibold rounded-xl text-sm transition-all duration-200 cursor-pointer border border-slate-700/40"
            >
              Close
            </button>
            <button
              id="modal-spin-again-button"
              type="button"
              onClick={onSpinAgain}
              className="flex-1 px-5 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold rounded-xl text-sm shadow-lg shadow-purple-600/20 hover:shadow-purple-500/30 transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <RotateCw className="w-4 h-4" /> Spin Again
            </button>
          </div>
        </div>
      </div>

      {/* Inline scale-in CSS animation */}
      <style>{`
        @keyframes scaleIn {
          0% {
            opacity: 0;
            transform: scale(0.9);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </>
  );
}
