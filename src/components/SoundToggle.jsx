import React, { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { toggleMute, getMuteStatus } from '../utils/audio';

export default function SoundToggle() {
  const [muted, setMuted] = useState(getMuteStatus());

  const handleToggle = () => {
    const newMuted = toggleMute();
    setMuted(newMuted);
  };

  return (
    <button
      id="sound-toggle-button"
      onClick={handleToggle}
      className="p-3 bg-slate-900/80 hover:bg-slate-800/80 border border-slate-700/60 rounded-xl text-slate-300 hover:text-white transition shadow-md cursor-pointer flex items-center justify-center gap-2 text-xs font-semibold"
      title={muted ? 'Unmute Sound' : 'Mute Sound'}
    >
      {muted ? (
        <>
          <VolumeX className="w-4 h-4 text-red-400" />
          <span>Muted</span>
        </>
      ) : (
        <>
          <Volume2 className="w-4 h-4 text-purple-400" />
          <span>Sound On</span>
        </>
      )}
    </button>
  );
}
