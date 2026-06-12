import { useEffect, useState } from 'react';

interface Props {
  durationMinutes: number;
  onExpire: () => void;
}

export default function Timer({ durationMinutes, onExpire }: Props) {
  const [seconds, setSeconds] = useState(durationMinutes * 60);

  useEffect(() => {
    if (seconds <= 0) { onExpire(); return; }
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds, onExpire]);

  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  const urgent = seconds < 300; // last 5 minutes

  return (
    <div className={`text-lg font-mono tabular-nums ${urgent ? 'text-red-400 animate-pulse' : 'text-slate-300'}`}>
      {m}:{s}
    </div>
  );
}
