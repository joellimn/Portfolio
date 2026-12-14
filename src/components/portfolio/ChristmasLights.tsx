const COLORS = ["#ff4b3a", "#ffd15a", "#3ecf5a", "#fff6d6"] as const;
const COUNT = 26;

/** Lowest the wave climbs. Keeps the wire and bulb caps under the 30px nav. */
function sag(t: number) {
  return 12 + Math.sin(t * Math.PI * 4) * 5 + Math.sin(t * Math.PI * 2) * 2;
}

function hang(index: number) {
  return sag(index / (COUNT - 1));
}

function wirePath() {
  const steps = 80;
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = t * 1000;
    const y = sag(t);
    d += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

export function ChristmasLights() {
  const path = wirePath();

  return (
    <div className="christmas-lights" aria-hidden>
      <svg className="christmas-lights-wire" viewBox="0 0 1000 48" preserveAspectRatio="none">
        <path
          d={path}
          fill="none"
          stroke="#1c2414"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {Array.from({ length: COUNT }, (_, index) => (
        <span
          key={index}
          className="christmas-bulb"
          style={{
            left: `${(index / (COUNT - 1)) * 100}%`,
            top: hang(index),
            animationDelay: `${(index % 7) * 0.22}s`,
            animationDuration: `${2.2 + (index % 4) * 0.35}s`,
            ["--bulb" as string]: COLORS[index % COLORS.length],
          }}
        />
      ))}
    </div>
  );
}
