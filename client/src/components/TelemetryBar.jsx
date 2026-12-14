import DotMatrix from './DotMatrix';

export default function TelemetryBar({
  channel = 'CH-28 // RX',
  status = 'SIGNAL RECEIVED : COMMUNITY ACTIVE',
  rightMetric = 'LATENCY 08 MS',
  dark = false,
}) {
  return (
    <div
      className={`w-full border-y ${
        dark
          ? 'bg-[#000000] text-white border-white/15'
          : 'bg-[#FCFFF9] text-[#0A0A0A] border-black/15'
      }`}
    >
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] tracking-wider uppercase">
        <div className="flex items-center gap-3">
          <DotMatrix dark={dark} />
          <span>[ {channel} ]</span>
        </div>
        <span className={dark ? 'text-white/75' : 'text-[#6B7075]'}>{status}</span>
        <div className="flex items-center gap-2">
          <span className="inline-block w-1.5 h-1.5 bg-[#00FF85]" />
          <span>{rightMetric}</span>
        </div>
      </div>
    </div>
  );
}
