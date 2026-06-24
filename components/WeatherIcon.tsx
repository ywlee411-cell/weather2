'use client';

interface Props {
  sky: number;   // 1=맑음 3=구름많음 4=흐림
  pty: number;   // 0=없음 1=비 2=비/눈 3=눈 4=소나기
  size?: number;
}

export default function WeatherIcon({ sky, pty, size = 72 }: Props) {
  const s = size;

  if (pty === 3) return <SnowIcon s={s} />;
  if (pty === 1 || pty === 2) return <RainIcon s={s} mixed={pty === 2} />;
  if (pty === 4) return <ShowerIcon s={s} />;
  if (sky === 1) return <SunIcon s={s} />;
  if (sky === 3) return <PartlyCloudyIcon s={s} />;
  return <CloudIcon s={s} />;
}

/* ─── Sun ──────────────────────────────────────────────────────────── */
function SunIcon({ s }: { s: number }) {
  const cx = s / 2, r = s * 0.22, rayLen = s * 0.14, rayOff = s * 0.3;
  const rays = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} fill="none">
      <defs>
        <radialGradient id="sun-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%"  stopColor="#FFE066" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#FF9900" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sun-body" cx="40%" cy="35%" r="70%">
          <stop offset="0%"  stopColor="#FFF176" />
          <stop offset="100%" stopColor="#FFB300" />
        </radialGradient>
      </defs>
      {/* Glow halo */}
      <circle cx={cx} cy={cx} r={s * 0.42} fill="url(#sun-glow)" className="sun-pulse" />
      {/* Rays */}
      <g style={{ transformOrigin: `${cx}px ${cx}px` }} className="sun-spin">
        {rays.map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const x1 = cx + Math.cos(rad) * rayOff;
          const y1 = cx + Math.sin(rad) * rayOff;
          const x2 = cx + Math.cos(rad) * (rayOff + rayLen);
          const y2 = cx + Math.sin(rad) * (rayOff + rayLen);
          return (
            <line
              key={deg}
              x1={x1} y1={y1} x2={x2} y2={y2}
              stroke="#FFD740"
              strokeWidth={s * 0.042}
              strokeLinecap="round"
              opacity="0.85"
            />
          );
        })}
      </g>
      {/* Body */}
      <circle cx={cx} cy={cx} r={r} fill="url(#sun-body)" />
      <circle cx={cx - r * 0.2} cy={cx - r * 0.2} r={r * 0.35} fill="white" fillOpacity="0.25" />
    </svg>
  );
}

/* ─── Cloud ─────────────────────────────────────────────────────────── */
function CloudIcon({ s }: { s: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
      <defs>
        <radialGradient id="cloud-fill" cx="45%" cy="30%" r="65%">
          <stop offset="0%"  stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#C8D8F0" />
        </radialGradient>
        <filter id="cloud-shadow">
          <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#0040a0" floodOpacity="0.15" />
        </filter>
      </defs>
      <g filter="url(#cloud-shadow)">
        <ellipse cx="40" cy="52" rx="28" ry="14" fill="url(#cloud-fill)" />
        <circle cx="28" cy="46" r="14" fill="url(#cloud-fill)" />
        <circle cx="44" cy="41" r="17" fill="url(#cloud-fill)" />
        <circle cx="58" cy="47" r="11" fill="url(#cloud-fill)" />
      </g>
      <ellipse cx="33" cy="39" rx="7" ry="4" fill="white" fillOpacity="0.4" />
    </svg>
  );
}

/* ─── Partly Cloudy ─────────────────────────────────────────────────── */
function PartlyCloudyIcon({ s }: { s: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
      <defs>
        <radialGradient id="pc-sun" cx="35%" cy="35%" r="70%">
          <stop offset="0%"  stopColor="#FFF176" />
          <stop offset="100%" stopColor="#FFB300" />
        </radialGradient>
        <radialGradient id="pc-cloud" cx="45%" cy="30%" r="65%">
          <stop offset="0%"  stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#C8D8F0" />
        </radialGradient>
        <filter id="pc-shadow">
          <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#0040a0" floodOpacity="0.12" />
        </filter>
      </defs>
      {/* Sun (back) */}
      <circle cx="26" cy="30" r="16" fill="url(#pc-sun)" opacity="0.95" />
      {/* Sun rays */}
      {[0,45,90,135,180,225,270,315].map(deg => {
        const rad = deg * Math.PI / 180;
        return (
          <line key={deg}
            x1={26 + Math.cos(rad)*17} y1={30 + Math.sin(rad)*17}
            x2={26 + Math.cos(rad)*23} y2={30 + Math.sin(rad)*23}
            stroke="#FFD740" strokeWidth="2.8" strokeLinecap="round" opacity="0.7"
          />
        );
      })}
      {/* Cloud (front) */}
      <g filter="url(#pc-shadow)">
        <ellipse cx="50" cy="60" rx="24" ry="12" fill="url(#pc-cloud)" />
        <circle cx="38" cy="54" r="12" fill="url(#pc-cloud)" />
        <circle cx="52" cy="49" r="14" fill="url(#pc-cloud)" />
        <circle cx="64" cy="55" r="9"  fill="url(#pc-cloud)" />
      </g>
    </svg>
  );
}

/* ─── Rain ───────────────────────────────────────────────────────────── */
function RainIcon({ s, mixed }: { s: number; mixed: boolean }) {
  const drops = mixed
    ? [{ x: 28, delay: '0s', rot: 15 }, { x: 40, delay: '0.35s', rot: -10 }, { x: 52, delay: '0.7s', rot: 15 }]
    : [{ x: 24, delay: '0s' }, { x: 36, delay: '0.3s' }, { x: 48, delay: '0.6s' }, { x: 60, delay: '0.2s' }];
  return (
    <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
      <defs>
        <radialGradient id="rain-cloud" cx="45%" cy="30%" r="65%">
          <stop offset="0%"  stopColor="#B0C4DE" />
          <stop offset="100%" stopColor="#7090B0" />
        </radialGradient>
      </defs>
      {/* Cloud */}
      <ellipse cx="40" cy="36" rx="26" ry="12" fill="url(#rain-cloud)" />
      <circle cx="28" cy="31" r="12" fill="url(#rain-cloud)" />
      <circle cx="42" cy="26" r="15" fill="url(#rain-cloud)" />
      <circle cx="56" cy="32" r="10" fill="url(#rain-cloud)" />
      {/* Drops */}
      {drops.map((d, i) =>
        mixed ? (
          /* snowflake crystal */
          <g key={i} style={{ animationDelay: (d as {delay:string}).delay }}>
            <text
              x={(d as {x:number}).x - 4} y="72"
              fontSize="10" fill="#90CAF9" opacity="0.85"
              style={{
                animation: `snow-drift 1.4s ease-in infinite`,
                animationDelay: (d as {delay:string}).delay,
              }}
            >❄</text>
          </g>
        ) : (
          <line key={i}
            x1={(d as {x:number}).x} y1="52"
            x2={(d as {x:number}).x - 3} y2="68"
            stroke="#60A5FA" strokeWidth="2.5" strokeLinecap="round"
            style={{
              animation: `rain-drop 1.1s ease-in infinite`,
              animationDelay: (d as {delay:string}).delay,
            }}
          />
        )
      )}
    </svg>
  );
}

/* ─── Shower ─────────────────────────────────────────────────────────── */
function ShowerIcon({ s }: { s: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
      <defs>
        <radialGradient id="shower-cloud" cx="45%" cy="30%" r="65%">
          <stop offset="0%"  stopColor="#C8D8F0" />
          <stop offset="100%" stopColor="#8AAACE" />
        </radialGradient>
        <radialGradient id="shower-sun" cx="35%" cy="35%" r="70%">
          <stop offset="0%"  stopColor="#FFF176" />
          <stop offset="100%" stopColor="#FFB300" />
        </radialGradient>
      </defs>
      <circle cx="18" cy="22" r="12" fill="url(#shower-sun)" opacity="0.9" />
      {[0,60,120,180,240,300].map(deg => {
        const rad = deg * Math.PI / 180;
        return <line key={deg}
          x1={18+Math.cos(rad)*13} y1={22+Math.sin(rad)*13}
          x2={18+Math.cos(rad)*18} y2={22+Math.sin(rad)*18}
          stroke="#FFD740" strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />;
      })}
      <ellipse cx="50" cy="38" rx="23" ry="11" fill="url(#shower-cloud)" />
      <circle cx="38" cy="33" r="11" fill="url(#shower-cloud)" />
      <circle cx="52" cy="28" r="13" fill="url(#shower-cloud)" />
      <circle cx="64" cy="34" r="9"  fill="url(#shower-cloud)" />
      {[36, 50, 62].map((x, i) => (
        <line key={i}
          x1={x} y1="52" x2={x-2} y2="64"
          stroke="#60A5FA" strokeWidth="2.2" strokeLinecap="round"
          style={{
            animation: `rain-drop 1.2s ease-in infinite`,
            animationDelay: `${i * 0.3}s`,
          }}
        />
      ))}
    </svg>
  );
}

/* ─── Snow ───────────────────────────────────────────────────────────── */
function SnowIcon({ s }: { s: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 80 80" fill="none">
      <defs>
        <radialGradient id="snow-cloud" cx="45%" cy="30%" r="65%">
          <stop offset="0%"  stopColor="#D0E4F8" />
          <stop offset="100%" stopColor="#9AB8D8" />
        </radialGradient>
      </defs>
      <ellipse cx="40" cy="34" rx="26" ry="12" fill="url(#snow-cloud)" />
      <circle cx="28" cy="29" r="12" fill="url(#snow-cloud)" />
      <circle cx="42" cy="24" r="15" fill="url(#snow-cloud)" />
      <circle cx="56" cy="30" r="10" fill="url(#snow-cloud)" />
      {[
        { x: 26, y: 56, delay: '0s' },
        { x: 40, y: 60, delay: '0.5s' },
        { x: 54, y: 54, delay: '1s' },
      ].map((f, i) => (
        <g key={i} style={{ animation: `snow-drift 1.8s ease-in infinite`, animationDelay: f.delay }}>
          {/* Snowflake arms */}
          {[0, 60, 120].map(deg => {
            const rad = deg * Math.PI / 180;
            return (
              <g key={deg}>
                <line x1={f.x} y1={f.y} x2={f.x + Math.cos(rad)*7} y2={f.y + Math.sin(rad)*7}
                  stroke="#B8D4F0" strokeWidth="1.8" strokeLinecap="round" />
                <line x1={f.x} y1={f.y} x2={f.x - Math.cos(rad)*7} y2={f.y - Math.sin(rad)*7}
                  stroke="#B8D4F0" strokeWidth="1.8" strokeLinecap="round" />
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}
