'use client';

import WeatherIcon from './WeatherIcon';
import { DayWeather, formatDate, getWeatherLabel } from '@/lib/weatherUtils';

interface WeatherCardProps {
  weather: DayWeather;
  index: number;
  visible: boolean;
  globalMin: number;
  globalMax: number;
  isToday: boolean;
}

function easeOutBack(t: number) {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export default function WeatherCard({
  weather,
  index,
  visible,
  globalMin,
  globalMax,
  isToday,
}: WeatherCardProps) {
  const { day, dayOfWeek } = formatDate(weather.date);
  const label = getWeatherLabel(weather.skyCode, weather.ptyCode);

  const range = globalMax - globalMin || 1;
  const barLeft = ((weather.minTemp - globalMin) / range) * 100;
  const barRight = ((weather.maxTemp - globalMin) / range) * 100;
  const barW = barRight - barLeft;

  const avg = (weather.maxTemp + weather.minTemp) / 2;
  const barGradient =
    avg >= 28 ? 'linear-gradient(90deg,#f97316,#ef4444)'
    : avg >= 20 ? 'linear-gradient(90deg,#facc15,#fb923c)'
    : avg >= 10 ? 'linear-gradient(90deg,#4ade80,#22d3ee)'
    : 'linear-gradient(90deg,#818cf8,#60a5fa)';

  const barGlow =
    avg >= 28 ? '#f97316' : avg >= 20 ? '#facc15' : avg >= 10 ? '#34d399' : '#818cf8';

  const delay = index * 110;
  const barDelay = delay + 500;

  /* today card accent color */
  const todayGlow = 'rgba(255,220,80,0.18)';

  return (
    <div
      className="relative group card-hover"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0) scale(1)' : 'translateY(52px) scale(0.94)',
        transition: `opacity 0.55s cubic-bezier(0.34,1.2,0.64,1) ${delay}ms,
                     transform 0.55s cubic-bezier(0.34,1.2,0.64,1) ${delay}ms`,
      }}
    >
      {/* Ambient glow behind card */}
      {isToday && (
        <div
          className="absolute -inset-3 rounded-3xl blur-xl pointer-events-none"
          style={{
            background: todayGlow,
            animation: 'glow-breathe 3s ease-in-out infinite',
          }}
        />
      )}

      {/* ── Card shell ─────────────────────────────────────────────── */}
      <div
        className="relative rounded-2xl overflow-hidden flex flex-col items-center"
        style={{
          background: isToday
            ? 'linear-gradient(160deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.14) 100%)'
            : 'linear-gradient(160deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.07) 100%)',
          border: isToday
            ? '1.5px solid rgba(255,255,255,0.55)'
            : '1px solid rgba(255,255,255,0.22)',
          boxShadow: isToday
            ? '0 8px 32px rgba(0,30,80,0.28), inset 0 1px 0 rgba(255,255,255,0.5)'
            : '0 4px 20px rgba(0,20,60,0.22), inset 0 1px 0 rgba(255,255,255,0.3)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
        }}
      >
        {/* Top shimmer line */}
        <div
          className="absolute top-0 left-0 right-0 h-px"
          style={{
            background: isToday
              ? 'linear-gradient(90deg,transparent,rgba(255,255,255,0.8),transparent)'
              : 'linear-gradient(90deg,transparent,rgba(255,255,255,0.35),transparent)',
          }}
        />

        {/* Today badge */}
        {isToday && (
          <div
            className="absolute top-2.5 right-2.5 text-[9px] font-bold tracking-widest px-1.5 py-0.5 rounded-full"
            style={{
              background: 'linear-gradient(90deg,#fbbf24,#f97316)',
              color: '#fff',
              boxShadow: '0 1px 8px rgba(251,191,36,0.5)',
            }}
          >
            TODAY
          </div>
        )}

        <div className="flex flex-col items-center w-full px-3 pt-4 pb-4 gap-0.5">

          {/* ── Day label ── */}
          <div
            className="text-[11px] font-semibold tracking-[0.15em] uppercase"
            style={{ color: isToday ? 'rgba(255,220,120,0.9)' : 'rgba(255,255,255,0.5)' }}
          >
            {dayOfWeek.replace('요일', '')}
          </div>

          {/* ── Date number ── */}
          <div
            className="font-black leading-none mt-0.5"
            style={{
              fontSize: 'clamp(22px, 3vw, 30px)',
              color: '#fff',
              textShadow: '0 2px 12px rgba(0,0,0,0.3)',
            }}
          >
            {day}
          </div>

          <div
            className="text-[10px] mb-1"
            style={{ color: 'rgba(255,255,255,0.35)' }}
          >
            {dayOfWeek}
          </div>

          {/* ── Divider ── */}
          <div className="w-6 h-px mb-2" style={{ background: 'rgba(255,255,255,0.18)' }} />

          {/* ── Weather icon ── */}
          <div className="my-0.5 drop-shadow-xl">
            <WeatherIcon sky={weather.skyCode} pty={weather.ptyCode} size={56} />
          </div>

          {/* ── Condition label ── */}
          <div
            className="text-[11px] font-medium mt-0.5 mb-2"
            style={{ color: 'rgba(255,255,255,0.72)' }}
          >
            {label}
          </div>

          {/* ── Divider ── */}
          <div className="w-6 h-px mb-2" style={{ background: 'rgba(255,255,255,0.18)' }} />

          {/* ── Max temperature ── */}
          <div
            className="font-extrabold leading-none"
            style={{
              fontSize: 'clamp(18px, 2.2vw, 22px)',
              background: 'linear-gradient(135deg,#fde68a,#fb923c)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            {weather.maxTemp}°
          </div>

          {/* ── Temperature range bar ── */}
          <div className="w-full mt-2 mb-1 px-1">
            {/* Track */}
            <div
              className="relative h-[6px] rounded-full w-full overflow-visible"
              style={{ background: 'rgba(255,255,255,0.08)' }}
            >
              {/* Fill */}
              <div
                className="absolute h-full rounded-full"
                style={{
                  left: `${barLeft}%`,
                  width: visible ? `${barW}%` : '0%',
                  background: barGradient,
                  boxShadow: `0 0 8px ${barGlow}`,
                  transition: `width 0.9s cubic-bezier(0.4,0,0.2,1) ${barDelay}ms`,
                  transformOrigin: 'left',
                }}
              />
              {/* End cap dot */}
              <div
                className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full border-2 border-white/60"
                style={{
                  left: `calc(${barLeft + (visible ? barW : 0)}% - 5px)`,
                  background: barGlow,
                  boxShadow: `0 0 6px ${barGlow}`,
                  transition: `left 0.9s cubic-bezier(0.4,0,0.2,1) ${barDelay}ms`,
                }}
              />
            </div>
          </div>

          {/* ── Min temperature ── */}
          <div
            className="font-semibold leading-none mt-0.5"
            style={{
              fontSize: 'clamp(13px, 1.6vw, 16px)',
              background: 'linear-gradient(135deg,#93c5fd,#818cf8)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            {weather.minTemp}°
          </div>

        </div>

        {/* Bottom shine */}
        <div
          className="absolute bottom-0 left-0 right-0 h-px"
          style={{ background: 'rgba(255,255,255,0.08)' }}
        />
      </div>
    </div>
  );
}
