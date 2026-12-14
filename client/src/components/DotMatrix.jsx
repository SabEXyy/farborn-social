/**
 * Signature Farborn 3x2 (or custom) 0px square telemetry dot matrix.
 */
export default function DotMatrix({ cols = 3, rows = 2, activeColor = '#00FF85', dark = false }) {
  const total = cols * rows;
  return (
    <div
      className="inline-grid gap-[3px] shrink-0"
      style={{ gridTemplateColumns: `repeat(${cols}, 4px)` }}
      aria-hidden="true"
    >
      {Array.from({ length: total }).map((_, idx) => (
        <span
          key={idx}
          className="block w-[4px] h-[4px]"
          style={{
            backgroundColor:
              idx === 0 || idx === total - 1
                ? activeColor
                : dark
                ? 'rgba(255,255,255,0.45)'
                : 'rgba(10,10,10,0.75)',
          }}
        />
      ))}
    </div>
  );
}
