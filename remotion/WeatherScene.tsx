import React from 'react';
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
  Easing,
} from 'remotion';
import type { DayWeather } from '../lib/weatherUtils';
import { formatDate, getWeatherEmoji, getWeatherLabel } from '../lib/weatherUtils';

// ────────────────────────────────────────────────────────────────
// Types & constants
// ────────────────────────────────────────────────────────────────
export interface WeatherSceneProps {
  weatherData: DayWeather[];
  locationName: string;
  dateLabel: string;  // e.g. "2026년 6월 24일 (수)"
}

const FONT = `'Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',Arial,sans-serif`;
const CARD_STAGGER   = 12;   // frames between each card start
const HEADER_IN      = 0;
const CARDS_START    = 18;
const BAR_FILL_DELAY = 30;   // frames after each card's spring settles

// ────────────────────────────────────────────────────────────────
// Background with animated clouds
// ────────────────────────────────────────────────────────────────
function SkyBackground({ frame, total }: { frame: number; total: number }) {
  const cx1 = interpolate(frame, [0, total], [-20, 60]);
  const cx2 = interpolate(frame, [0, total], [0, -40]);
  const cx3 = interpolate(frame, [0, total], [10, 30]);

  return (
    <AbsoluteFill>
      <div style={{
        width: '100%', height: '100%',
        background: 'linear-gradient(185deg,#040e2a 0%,#0b2461 22%,#1250a0 48%,#2882d4 72%,#5aafe8 88%,#90d0f5 100%)',
      }} />

      {/* Sun glow */}
      <div style={{
        position: 'absolute', top: '-8%', right: '-4%',
        width: '52%', height: '52%',
        background: 'radial-gradient(circle,rgba(255,220,80,.22) 0%,rgba(255,160,30,.09) 35%,transparent 70%)',
        borderRadius: '50%',
      }} />

      {/* Cloud 1 – far */}
      <svg
        style={{ position: 'absolute', top: '4%', left: `${cx1}px`, width: '38%', opacity: 0.32 }}
        viewBox="0 0 480 160"
      >
        <defs><filter id="cb1"><feGaussianBlur stdDeviation="5" /></filter></defs>
        <g filter="url(#cb1)" fill="white">
          <ellipse cx="240" cy="110" rx="200" ry="56" />
          <ellipse cx="160" cy="86"  rx="108" ry="66" />
          <ellipse cx="312" cy="78"  rx="98"  ry="60" />
          <ellipse cx="382" cy="94"  rx="78"  ry="48" />
        </g>
      </svg>

      {/* Cloud 2 – mid */}
      <svg
        style={{ position: 'absolute', top: '2%', right: `${cx2}px`, width: '44%', opacity: 0.44 }}
        viewBox="0 0 560 180"
      >
        <defs><filter id="cb2"><feGaussianBlur stdDeviation="4" /></filter></defs>
        <g filter="url(#cb2)" fill="white">
          <ellipse cx="280" cy="120" rx="228" ry="62" />
          <ellipse cx="178" cy="94"  rx="128" ry="76" />
          <ellipse cx="362" cy="84"  rx="118" ry="72" />
          <ellipse cx="460" cy="104" rx="88"  ry="54" />
        </g>
      </svg>

      {/* Cloud 3 – near bottom */}
      <svg
        style={{ position: 'absolute', bottom: '8%', left: `${cx3}px`, width: '52%', opacity: 0.18 }}
        viewBox="0 0 640 200"
      >
        <defs><filter id="cb3"><feGaussianBlur stdDeviation="7" /></filter></defs>
        <g filter="url(#cb3)" fill="white">
          <ellipse cx="320" cy="140" rx="278" ry="68" />
          <ellipse cx="198" cy="108" rx="158" ry="88" />
          <ellipse cx="432" cy="98"  rx="148" ry="82" />
          <ellipse cx="562" cy="124" rx="108" ry="62" />
        </g>
      </svg>

      {/* Horizon haze */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: '28%',
        background: 'linear-gradient(to top,rgba(255,255,255,.07),transparent)',
      }} />
    </AbsoluteFill>
  );
}

// ────────────────────────────────────────────────────────────────
// Header
// ────────────────────────────────────────────────────────────────
function Header({ frame, fps, locationName, dateLabel }: {
  frame: number; fps: number; locationName: string; dateLabel: string;
}) {
  const progress = spring({ frame: frame - HEADER_IN, fps, config: { damping: 16, stiffness: 180 } });
  const opacity  = interpolate(progress, [0, 1], [0, 1]);
  const y        = interpolate(progress, [0, 1], [-24, 0]);

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 110, opacity, transform: `translateY(${y}px)` }}>
      {/* Glass bar */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'rgba(0,0,0,0.2)',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        backdropFilter: 'blur(8px)',
      }} />

      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 44px', height: '100%' }}>
        {/* Left: logo + title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            background: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: 10, padding: '5px 12px',
            fontFamily: FONT, fontWeight: 900, fontSize: 13,
            color: 'white', letterSpacing: '0.14em',
          }}>
            KBS<span style={{ fontWeight: 400, opacity: 0.4, fontSize: 10, marginLeft: 6 }}>WEATHER</span>
          </div>
          <div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 34, color: '#fff', letterSpacing: '-0.01em', lineHeight: 1 }}>
              주간 날씨
            </div>
            <div style={{ fontFamily: FONT, fontSize: 14, color: 'rgba(255,255,255,0.55)', marginTop: 4 }}>
              {locationName}&nbsp;&nbsp;·&nbsp;&nbsp;°C
            </div>
          </div>
        </div>

        {/* Right: date */}
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontFamily: FONT, fontSize: 16, color: 'rgba(255,255,255,0.6)', letterSpacing: '0.06em' }}>
            {dateLabel}
          </div>
        </div>
      </div>

      {/* Accent line */}
      <div style={{
        position: 'absolute', bottom: 0, left: 44, right: 44, height: 1,
        background: 'linear-gradient(90deg,transparent,rgba(255,255,255,0.2),transparent)',
      }} />
    </div>
  );
}

// ────────────────────────────────────────────────────────────────
// Single weather card
// ────────────────────────────────────────────────────────────────
function Card({
  day, index, frame, fps,
  globalMin, globalMax, isToday, cardW, cardH, x, y0,
}: {
  day: DayWeather; index: number; frame: number; fps: number;
  globalMin: number; globalMax: number; isToday: boolean;
  cardW: number; cardH: number; x: number; y0: number;
}) {
  const cardFrame = frame - CARDS_START - index * CARD_STAGGER;
  const progress  = spring({ frame: cardFrame, fps, config: { damping: 14, stiffness: 180 } });
  const opacity   = interpolate(Math.min(progress, 1), [0, 0.35, 1], [0, 0.6, 1]);
  const ty        = interpolate(progress, [0, 1], [56, 0]);

  // Temperature bar fill (delayed after card entrance settles)
  const barFrame    = frame - CARDS_START - index * CARD_STAGGER - BAR_FILL_DELAY;
  const barProgress = spring({ frame: barFrame, fps, config: { damping: 18, stiffness: 140 } });

  const { day: dayNum, dayOfWeek } = formatDate(day.date);
  const emoji   = getWeatherEmoji(day.skyCode, day.ptyCode);
  const label   = getWeatherLabel(day.skyCode, day.ptyCode);

  const range    = globalMax - globalMin || 1;
  const pMin     = (day.minTemp - globalMin) / range;
  const pMax     = (day.maxTemp - globalMin) / range;
  const barLeft  = pMin * 100;
  const barFill  = (pMax - pMin) * 100;

  const avg = (day.maxTemp + day.minTemp) / 2;
  const barColor = avg >= 28 ? ['#f97316','#ef4444']
    : avg >= 20 ? ['#facc15','#fb923c']
    : ['#4ade80','#22d3ee'];

  const cy = y0 + ty;

  return (
    <div style={{
      position: 'absolute',
      left: x, top: cy,
      width: cardW, height: cardH,
      opacity,
    }}>
      {/* Today glow */}
      {isToday && (
        <div style={{
          position: 'absolute',
          inset: -12,
          borderRadius: 28,
          background: 'rgba(255,210,60,0.12)',
          filter: 'blur(16px)',
        }} />
      )}

      {/* Card body */}
      <div style={{
        position: 'relative',
        width: '100%', height: '100%',
        borderRadius: 18,
        background: isToday
          ? 'linear-gradient(160deg,rgba(255,255,255,0.26),rgba(255,255,255,0.12))'
          : 'linear-gradient(160deg,rgba(255,255,255,0.16),rgba(255,255,255,0.06))',
        border: isToday
          ? '1.5px solid rgba(255,255,255,0.5)'
          : '1px solid rgba(255,255,255,0.2)',
        backdropFilter: 'blur(10px)',
        boxShadow: isToday
          ? '0 8px 32px rgba(0,30,80,0.3),inset 0 1px 0 rgba(255,255,255,0.45)'
          : '0 4px 20px rgba(0,20,60,0.2),inset 0 1px 0 rgba(255,255,255,0.25)',
        overflow: 'hidden',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        padding: '18px 12px',
        gap: 0,
        boxSizing: 'border-box',
      }}>
        {/* Top shimmer */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 1,
          background: isToday
            ? 'linear-gradient(90deg,transparent,rgba(255,255,255,0.7),transparent)'
            : 'linear-gradient(90deg,transparent,rgba(255,255,255,0.3),transparent)',
        }} />

        {/* TODAY badge */}
        {isToday && (
          <div style={{
            position: 'absolute', top: 8, right: 8,
            background: 'linear-gradient(90deg,#fbbf24,#f97316)',
            color: '#fff', fontSize: 8, fontWeight: 900,
            letterSpacing: '0.1em', borderRadius: 20,
            padding: '2px 6px', fontFamily: FONT,
          }}>TODAY</div>
        )}

        {/* Day short */}
        <div style={{ fontFamily: FONT, fontSize: 12, fontWeight: 600, color: isToday ? 'rgba(255,220,100,0.9)' : 'rgba(255,255,255,0.5)', letterSpacing: '0.14em', marginTop: 2 }}>
          {dayOfWeek.replace('요일', '')}
        </div>

        {/* Date number */}
        <div style={{ fontFamily: FONT, fontSize: Math.min(30, cardW * 0.18), fontWeight: 900, color: '#fff', lineHeight: 1, marginTop: 3 }}>
          {dayNum}
        </div>

        {/* Day of week */}
        <div style={{ fontFamily: FONT, fontSize: 10, color: 'rgba(255,255,255,0.35)', marginTop: 2 }}>
          {dayOfWeek}
        </div>

        {/* Divider */}
        <div style={{ width: 28, height: 1, background: 'rgba(255,255,255,0.18)', margin: '10px 0 8px' }} />

        {/* Weather emoji */}
        <div style={{ fontSize: Math.min(40, cardW * 0.24), lineHeight: 1, filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.4))' }}>
          {emoji}
        </div>

        {/* Condition label */}
        <div style={{ fontFamily: FONT, fontSize: 11, fontWeight: 500, color: 'rgba(255,255,255,0.72)', marginTop: 6 }}>
          {label}
        </div>

        {/* Divider */}
        <div style={{ width: 28, height: 1, background: 'rgba(255,255,255,0.18)', margin: '10px 0 8px' }} />

        {/* Max temp */}
        <div style={{
          fontFamily: FONT, fontSize: Math.min(22, cardW * 0.14), fontWeight: 800,
          background: 'linear-gradient(135deg,#fde68a,#fb923c)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          lineHeight: 1,
        }}>
          {day.maxTemp}°
        </div>

        {/* Temperature bar */}
        <div style={{ width: '82%', marginTop: 10, marginBottom: 6, position: 'relative', height: 7 }}>
          {/* Track */}
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.1)', borderRadius: 4 }} />
          {/* Fill */}
          <div style={{
            position: 'absolute',
            left: `${barLeft}%`,
            width: `${barFill * barProgress}%`,
            height: '100%',
            borderRadius: 4,
            background: `linear-gradient(90deg,${barColor[0]},${barColor[1]})`,
            boxShadow: `0 0 8px ${barColor[0]}`,
          }} />
          {/* End cap */}
          <div style={{
            position: 'absolute',
            left: `calc(${barLeft + barFill * barProgress}% - 5px)`,
            top: '50%', transform: 'translateY(-50%)',
            width: 10, height: 10, borderRadius: '50%',
            background: barColor[1],
            border: '2px solid rgba(255,255,255,0.6)',
            boxShadow: `0 0 6px ${barColor[1]}`,
          }} />
        </div>

        {/* Min temp */}
        <div style={{
          fontFamily: FONT, fontSize: Math.min(15, cardW * 0.1), fontWeight: 600,
          background: 'linear-gradient(135deg,#93c5fd,#818cf8)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          lineHeight: 1,
        }}>
          {day.minTemp}°
        </div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────
// Main composition
// ────────────────────────────────────────────────────────────────
export function WeatherScene({ weatherData, locationName, dateLabel }: WeatherSceneProps) {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();

  const n         = weatherData.length;
  const padX      = 44;
  const gapX      = 12;
  const cardW     = Math.floor((width - padX * 2 - gapX * (n - 1)) / Math.max(n, 1));
  const headerH   = 110;
  const cardAreaY = headerH + 20;
  const cardH     = height - cardAreaY - 30;

  const globalMin = n ? Math.min(...weatherData.map(d => d.minTemp)) : 0;
  const globalMax = n ? Math.max(...weatherData.map(d => d.maxTemp)) : 30;

  const today = new Date();
  const todayStr = `${today.getFullYear()}${String(today.getMonth()+1).padStart(2,'0')}${String(today.getDate()).padStart(2,'0')}`;

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <SkyBackground frame={frame} total={durationInFrames} />
      <Header frame={frame} fps={fps} locationName={locationName} dateLabel={dateLabel} />

      {weatherData.map((day, i) => (
        <Card
          key={day.date}
          day={day}
          index={i}
          frame={frame}
          fps={fps}
          globalMin={globalMin}
          globalMax={globalMax}
          isToday={day.date === todayStr}
          cardW={cardW}
          cardH={cardH}
          x={padX + i * (cardW + gapX)}
          y0={cardAreaY}
        />
      ))}
    </AbsoluteFill>
  );
}
