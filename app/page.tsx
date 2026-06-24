'use client';

import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import WeatherCard from '@/components/WeatherCard';
import { DayWeather, latLonToGrid, makeSampleData } from '@/lib/weatherUtils';

// Remotion Player must be client-only (no SSR)
const RemotionPlayerPanel = dynamic(() => import('@/components/RemotionPlayerPanel'), { ssr: false });

// ────────────────────────────────────────────────────────────────
const RESOLUTIONS = [
  { label: '1280×720 HD',   w: 1280, h: 720,  id: 'WeatherVideoHD'  },
  { label: '1920×1080 FHD', w: 1920, h: 1080, id: 'WeatherVideoFHD' },
];
const FPS_OPTIONS = [24, 30, 60];
const DURATION_FRAMES = 180; // 6s at 30fps

const PRESETS = [
  { name: '서울', lat: 37.5665,  lon: 126.978  },
  { name: '부산', lat: 35.1796,  lon: 129.0756 },
  { name: '제주', lat: 33.4996,  lon: 126.5312 },
  { name: '강릉', lat: 37.7519,  lon: 128.8761 },
];

export default function WeatherPage() {
  const [data,       setData]       = useState<DayWeather[]>([]);
  const [source,     setSource]     = useState('');
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [visible,    setVisible]    = useState(false);
  const [location,   setLocation]   = useState(PRESETS[0]);
  const [locInput,   setLocInput]   = useState('37.5665,126.978');
  const [locName,    setLocName]    = useState('서울');
  const [resolution, setResolution] = useState(0);
  const [fps,        setFps]        = useState(30);
  const [rendering,  setRendering]  = useState(false);
  const [renderMsg,  setRenderMsg]  = useState('');
  const [showPlayer, setShowPlayer] = useState(false);
  const [now,        setNow]        = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const fetchWeather = useCallback(async () => {
    setLoading(true);
    setVisible(false);
    setError('');
    try {
      const { nx, ny } = latLonToGrid(location.lat, location.lon);
      const res  = await fetch(`/api/weather?nx=${nx}&ny=${ny}&name=${encodeURIComponent(location.name)}`);
      const json = await res.json();
      setData(json.data || []);
      setSource(json.source || '');
    } catch {
      setError('날씨를 불러오지 못했습니다.');
    } finally {
      setLoading(false);
      setTimeout(() => setVisible(true), 80);
    }
  }, [location]);

  useEffect(() => { fetchWeather(); }, [fetchWeather]);

  const handleReplay = () => { setVisible(false); setTimeout(() => setVisible(true), 40); };

  const applyLocation = () => {
    const [a, b] = locInput.split(',').map(s => s.trim());
    const lat = parseFloat(a), lon = parseFloat(b);
    if (!isNaN(lat) && !isNaN(lon)) setLocation({ name: locName, lat, lon });
  };

  const globalMin = data.length ? Math.min(...data.map(d => d.minTemp)) : 0;
  const globalMax = data.length ? Math.max(...data.map(d => d.maxTemp)) : 30;
  const DAYS_KO   = ['일','월','화','수','목','금','토'];
  const todayStr  = `${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}`;
  const hhmm      = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
  const dateLabel = `${now.getFullYear()}년 ${now.getMonth()+1}월 ${now.getDate()}일 (${DAYS_KO[now.getDay()]})`;

  // ── Remotion 서버사이드 렌더 ────────────────────────────────────
  const handleRenderMP4 = async () => {
    if (rendering) return;
    setRendering(true);
    setRenderMsg('번들 준비 중…  (최초 30초 소요)');

    const { w, h } = RESOLUTIONS[resolution];

    try {
      const res = await fetch('/api/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          weatherData: data,
          locationName: location.name,
          dateLabel,
          width: w, height: h,
          fps, durationInFrames: DURATION_FRAMES,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(err.error || `HTTP ${res.status}`);
      }

      setRenderMsg('다운로드 준비 중…');
      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = `주간날씨_${location.name}_${todayStr}.mp4`;
      a.click();
      URL.revokeObjectURL(url);
      setRenderMsg('완료!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setRenderMsg('');
      alert(`렌더링 오류:\n\n${msg}`);
    } finally {
      setRendering(false);
      setTimeout(() => setRenderMsg(''), 3000);
    }
  };

  return (
    <div
      className="min-h-screen w-full overflow-hidden relative"
      style={{ background: 'linear-gradient(185deg,#040e2a 0%,#0b2461 22%,#1250a0 48%,#2882d4 72%,#5aafe8 88%,#90d0f5 100%)' }}
    >
      {/* ── Atmospheric layers ──────────────────────────────────── */}
      <div className="fixed pointer-events-none" style={{ top:'-10%', right:'-5%', width:'55vw', height:'55vw', background:'radial-gradient(circle,rgba(255,220,80,.18) 0%,rgba(255,160,30,.08) 35%,transparent 70%)', borderRadius:'50%' }} />
      <div className="fixed bottom-0 left-0 right-0 pointer-events-none" style={{ height:'30%', background:'linear-gradient(to top,rgba(255,255,255,.06),transparent)' }} />

      {/* ── Clouds ─────────────────────────────────────────────── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <svg className="cloud-a absolute opacity-30" style={{ top:'4%', left:'-2%', width:'38%' }} viewBox="0 0 480 160">
          <defs><filter id="cf0"><feGaussianBlur stdDeviation="4"/></filter></defs>
          <g filter="url(#cf0)" fill="white">
            <ellipse cx="240" cy="110" rx="200" ry="58"/><ellipse cx="160" cy="88" rx="110" ry="68"/>
            <ellipse cx="310" cy="80" rx="100" ry="62"/><ellipse cx="380" cy="95" rx="80" ry="50"/>
          </g>
        </svg>
        <svg className="cloud-b absolute opacity-45" style={{ top:'2%', right:'-3%', width:'42%' }} viewBox="0 0 560 180">
          <defs><filter id="cf1"><feGaussianBlur stdDeviation="3"/></filter></defs>
          <g filter="url(#cf1)" fill="white">
            <ellipse cx="280" cy="120" rx="230" ry="65"/><ellipse cx="180" cy="96" rx="130" ry="78"/>
            <ellipse cx="360" cy="86" rx="120" ry="74"/><ellipse cx="460" cy="105" rx="90" ry="56"/>
          </g>
        </svg>
        <svg className="cloud-c absolute opacity-20" style={{ bottom:'10%', left:'5%', width:'50%' }} viewBox="0 0 640 200">
          <defs><filter id="cf2"><feGaussianBlur stdDeviation="6"/></filter></defs>
          <g filter="url(#cf2)" fill="white">
            <ellipse cx="320" cy="140" rx="280" ry="70"/><ellipse cx="200" cy="110" rx="160" ry="90"/>
            <ellipse cx="430" cy="100" rx="150" ry="85"/><ellipse cx="560" cy="125" rx="110" ry="65"/>
          </g>
        </svg>
      </div>

      {/* ── Main ─────────────────────────────────────────────────── */}
      <div className="relative z-10 flex flex-col min-h-screen px-5 py-6 md:px-10 md:py-8 max-w-screen-xl mx-auto">

        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl" style={{ background:'rgba(255,255,255,.08)', border:'1px solid rgba(255,255,255,.18)', backdropFilter:'blur(12px)' }}>
              <span className="font-black text-white text-sm tracking-widest">KBS</span>
              <span style={{ color:'rgba(255,255,255,.35)', fontSize:10, letterSpacing:'0.1em' }}>WEATHER</span>
            </div>
            <div>
              <h1 className="font-extrabold leading-tight" style={{ fontSize:'clamp(22px,3vw,34px)', color:'#fff', textShadow:'0 2px 16px rgba(0,0,0,.4)', letterSpacing:'-0.01em' }}>
                주간 날씨
              </h1>
              <p style={{ color:'rgba(255,255,255,.55)', fontSize:13, fontWeight:500, marginTop:1 }}>
                {location.name}&nbsp;&nbsp;·&nbsp;&nbsp;°C
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="font-mono font-light tabular-nums" style={{ fontSize:'clamp(28px,3.5vw,42px)', color:'#fff', textShadow:'0 0 24px rgba(255,255,255,.25)', letterSpacing:'0.04em' }}>{hhmm}</div>
            <div style={{ color:'rgba(255,255,255,.45)', fontSize:12, textAlign:'right', marginTop:2 }}>{dateLabel}</div>
          </div>
        </header>

        <div className="mb-8 h-px w-full" style={{ background:'linear-gradient(90deg,transparent,rgba(255,255,255,.2),transparent)' }} />

        {/* ── Weather cards ──────────────────────────────────────── */}
        <main className="flex-1 flex flex-col justify-center">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-4 h-56">
              <div className="flex gap-1.5">
                {[0,1,2].map(i => (
                  <div key={i} className="w-2.5 h-2.5 rounded-full bg-white/60" style={{ animation:`glow-breathe 1.2s ease-in-out infinite`, animationDelay:`${i*.2}s` }} />
                ))}
              </div>
              <p style={{ color:'rgba(255,255,255,.5)', fontSize:14 }}>날씨 불러오는 중…</p>
            </div>
          ) : error ? (
            <p className="text-center py-16" style={{ color:'#fca5a5' }}>{error}</p>
          ) : (
            <div className="grid gap-3 md:gap-4" style={{ gridTemplateColumns:`repeat(${data.length},1fr)` }}>
              {data.map((w, i) => (
                <WeatherCard key={w.date} weather={w} index={i} visible={visible}
                  globalMin={globalMin} globalMax={globalMax} isToday={w.date === todayStr} />
              ))}
            </div>
          )}
        </main>

        {/* ── Remotion Player panel (toggle) ─────────────────────── */}
        {showPlayer && (
          <div className="mt-8 rounded-2xl overflow-hidden" style={{ border:'1px solid rgba(255,255,255,.15)', background:'rgba(0,0,0,.35)', backdropFilter:'blur(8px)' }}>
            <div className="flex items-center justify-between px-4 py-2" style={{ borderBottom:'1px solid rgba(255,255,255,.1)' }}>
              <span className="text-white/60 text-xs font-semibold tracking-widest uppercase">Remotion 미리보기</span>
              <button onClick={() => setShowPlayer(false)} className="text-white/40 hover:text-white/70 text-lg leading-none">×</button>
            </div>
            <RemotionPlayerPanel
              weatherData={data.length ? data : makeSampleData()}
              locationName={location.name}
              dateLabel={dateLabel}
              fps={fps}
              durationInFrames={DURATION_FRAMES}
            />
          </div>
        )}

        <div className="mt-8 mb-5 h-px w-full" style={{ background:'linear-gradient(90deg,transparent,rgba(255,255,255,.12),transparent)' }} />

        {/* ── Footer ─────────────────────────────────────────────── */}
        <footer className="flex flex-col gap-4">
          {source === 'sample' && (
            <div className="flex items-center gap-2 text-xs px-4 py-2 rounded-xl self-start" style={{ background:'rgba(251,191,36,.12)', border:'1px solid rgba(251,191,36,.3)', color:'rgba(251,191,36,.9)' }}>
              <span>⚠</span><span>API 미연결 — 예시 데이터 표시 중</span>
            </div>
          )}

          {/* Location */}
          <div className="flex flex-wrap gap-2 items-center p-3 rounded-2xl" style={{ background:'rgba(0,0,0,.22)', border:'1px solid rgba(255,255,255,.08)', backdropFilter:'blur(8px)' }}>
            <span style={{ color:'rgba(255,255,255,.35)', fontSize:11, fontWeight:600, letterSpacing:'0.12em', marginRight:4 }}>위치</span>
            <input value={locName} onChange={e => setLocName(e.target.value)} placeholder="지역명"
              className="rounded-xl px-3 py-1.5 text-white text-sm w-20 focus:outline-none"
              style={{ background:'rgba(255,255,255,.09)', border:'1px solid rgba(255,255,255,.15)' }} />
            <input value={locInput} onChange={e => setLocInput(e.target.value)} placeholder="위도,경도"
              className="rounded-xl px-3 py-1.5 text-white text-sm w-36 font-mono focus:outline-none"
              style={{ background:'rgba(255,255,255,.09)', border:'1px solid rgba(255,255,255,.15)' }} />
            <button onClick={applyLocation}
              className="rounded-xl px-4 py-1.5 text-white text-sm font-semibold transition-all active:scale-95"
              style={{ background:'rgba(59,130,246,.55)', border:'1px solid rgba(96,165,250,.4)' }}>조회</button>
            {PRESETS.map(p => (
              <button key={p.name}
                onClick={() => { setLocName(p.name); setLocInput(`${p.lat},${p.lon}`); setLocation(p); }}
                className="rounded-xl px-3 py-1.5 text-xs transition-all active:scale-95"
                style={{ background: location.name===p.name ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.07)', border:'1px solid rgba(255,255,255,.15)', color: location.name===p.name ? '#fff' : 'rgba(255,255,255,.6)', fontWeight: location.name===p.name ? 700 : 400 }}>
                {p.name}
              </button>
            ))}
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-3">

            {/* Replay */}
            <button onClick={handleReplay}
              className="flex items-center gap-2 rounded-full px-5 py-2.5 text-white text-sm font-semibold transition-all active:scale-95"
              style={{ background:'rgba(255,255,255,.14)', border:'1px solid rgba(255,255,255,.3)', backdropFilter:'blur(8px)', boxShadow:'0 2px 12px rgba(0,0,0,.2)' }}>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 5V2L8 6l4 4V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/>
              </svg>
              다시 재생
            </button>

            {/* Toggle Player preview */}
            <button onClick={() => setShowPlayer(v => !v)}
              className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all active:scale-95"
              style={{
                background: showPlayer ? 'rgba(52,211,153,.25)' : 'rgba(255,255,255,.1)',
                border: showPlayer ? '1px solid rgba(52,211,153,.5)' : '1px solid rgba(255,255,255,.2)',
                color: showPlayer ? '#6ee7b7' : 'rgba(255,255,255,.8)',
                backdropFilter:'blur(8px)',
              }}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <polygon points="5 3 19 12 5 21 5 3"/>
              </svg>
              {showPlayer ? '미리보기 닫기' : 'Remotion 미리보기'}
            </button>

            {/* Resolution + FPS */}
            {[
              { value: resolution, options: RESOLUTIONS.map((r,i) => ({ v:i, label:r.label })), onChange: (v:number) => setResolution(v) },
              { value: fps,        options: FPS_OPTIONS.map(f => ({ v:f, label:`${f}fps` })),    onChange: (v:number) => setFps(v) },
            ].map((sel, si) => (
              <select key={si} value={sel.value} onChange={e => sel.onChange(Number(e.target.value))}
                className="rounded-xl px-3 py-2 text-white text-sm focus:outline-none"
                style={{ background:'rgba(0,0,0,.3)', border:'1px solid rgba(255,255,255,.15)' }}>
                {sel.options.map(o => <option key={o.v} value={o.v} className="bg-gray-900">{o.label}</option>)}
              </select>
            ))}

            {/* Remotion Render MP4 */}
            <button onClick={handleRenderMP4} disabled={rendering || loading}
              className="flex items-center gap-2 rounded-full px-5 py-2.5 text-white text-sm font-semibold transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed min-w-[160px] justify-center"
              style={{
                background: rendering ? 'rgba(99,102,241,.4)' : 'linear-gradient(135deg,rgba(99,102,241,.75),rgba(139,92,246,.75))',
                border:'1px solid rgba(167,139,250,.4)',
                backdropFilter:'blur(8px)',
                boxShadow:'0 2px 16px rgba(99,102,241,.3)',
              }}>
              {rendering ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                  </svg>
                  <span className="truncate max-w-[130px]">{renderMsg || '렌더링 중…'}</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/>
                    <polygon points="10 8 16 12 10 16 10 8" fill="currentColor" stroke="none"/>
                  </svg>
                  Remotion 렌더
                </>
              )}
            </button>
          </div>

          {/* Render status */}
          {rendering && (
            <div className="flex items-center gap-3 px-4 py-2 rounded-xl" style={{ background:'rgba(99,102,241,.12)', border:'1px solid rgba(167,139,250,.25)' }}>
              <div className="w-1.5 h-1.5 rounded-full bg-violet-400" style={{ animation:'glow-breathe 1s ease-in-out infinite' }} />
              <span className="text-violet-300 text-xs">{renderMsg}</span>
              <span className="text-white/30 text-xs ml-auto">서버사이드 렌더링 (Remotion + Chrome)</span>
            </div>
          )}
        </footer>
      </div>
    </div>
  );
}
