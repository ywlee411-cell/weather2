// ────────────────────────────────────────────────────────────────
// KMA Lambert Conformal Conic  lat/lon → grid (nx, ny)
// ────────────────────────────────────────────────────────────────
const RE = 6371.00877, GRID = 5.0, SLAT1 = 30.0, SLAT2 = 60.0;
const OLON = 126.0, OLAT = 38.0, XO = 43, YO = 136;
const DEGRAD = Math.PI / 180.0;

export function latLonToGrid(lat: number, lon: number): { nx: number; ny: number } {
  const re = RE / GRID;
  const slat1 = SLAT1 * DEGRAD, slat2 = SLAT2 * DEGRAD;
  const olon  = OLON  * DEGRAD, olat  = OLAT  * DEGRAD;

  let sn = Math.tan(Math.PI * 0.25 + slat2 * 0.5) / Math.tan(Math.PI * 0.25 + slat1 * 0.5);
  sn = Math.log(Math.cos(slat1) / Math.cos(slat2)) / Math.log(sn);
  let sf = Math.tan(Math.PI * 0.25 + slat1 * 0.5);
  sf = (Math.pow(sf, sn) * Math.cos(slat1)) / sn;
  let ro = Math.tan(Math.PI * 0.25 + olat * 0.5);
  ro = (re * sf) / Math.pow(ro, sn);

  const ra = Math.tan(Math.PI * 0.25 + lat * DEGRAD * 0.5);
  const r  = (re * sf) / Math.pow(ra, sn);
  let theta = lon * DEGRAD - olon;
  if (theta >  Math.PI) theta -= 2 * Math.PI;
  if (theta < -Math.PI) theta += 2 * Math.PI;
  theta *= sn;

  return {
    nx: Math.floor(r * Math.sin(theta) + XO + 0.5),
    ny: Math.floor(ro - r * Math.cos(theta) + YO + 0.5),
  };
}

// ────────────────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────────────────
export interface DayWeather {
  date:    string;  // YYYYMMDD
  maxTemp: number;
  minTemp: number;
  skyCode: number;  // 1=맑음 3=구름많음 4=흐림
  ptyCode: number;  // 0=없음 1=비 2=비/눈 3=눈 4=소나기
  source?: 'short' | 'mid';
}

export interface ApiItem {
  category: string;
  fcstDate: string;
  fcstTime: string;
  fcstValue: string;
  nx: number;
  ny: number;
}

// ────────────────────────────────────────────────────────────────
// Weather label / emoji helpers
// ────────────────────────────────────────────────────────────────
export function getWeatherEmoji(sky: number, pty: number): string {
  if (pty === 1) return '🌧';
  if (pty === 2) return '🌨';
  if (pty === 3) return '❄️';
  if (pty === 4) return '🌦';
  if (sky === 1) return '☀️';
  if (sky === 3) return '⛅';
  if (sky === 4) return '☁️';
  return '☀️';
}

export function getWeatherLabel(sky: number, pty: number): string {
  if (pty === 1) return '비';
  if (pty === 2) return '비/눈';
  if (pty === 3) return '눈';
  if (pty === 4) return '소나기';
  if (sky === 1) return '맑음';
  if (sky === 3) return '구름많음';
  if (sky === 4) return '흐림';
  return '맑음';
}

export const DAYS_FULL_KR = ['일요일','월요일','화요일','수요일','목요일','금요일','토요일'];

export function formatDate(dateStr: string) {
  const y = parseInt(dateStr.slice(0,4));
  const m = parseInt(dateStr.slice(4,6));
  const d = parseInt(dateStr.slice(6,8));
  return { month: m, day: d, dayOfWeek: DAYS_FULL_KR[new Date(y, m-1, d).getDay()] };
}

// ────────────────────────────────────────────────────────────────
// 단기예보 base_time  (발표 후 10분 여유)
// ────────────────────────────────────────────────────────────────
export function getShortBaseDateTime() {
  const kst  = new Date(Date.now() + 9 * 3_600_000);
  const hour = kst.getUTCHours(), min = kst.getUTCMinutes();

  const slots = [2, 5, 8, 11, 14, 17, 20, 23];
  let baseHour = 23, offset = -1;
  for (let i = slots.length - 1; i >= 0; i--) {
    if (hour > slots[i] || (hour === slots[i] && min >= 10)) {
      baseHour = slots[i]; offset = 0; break;
    }
  }
  const base = new Date(kst.getTime() + offset * 86_400_000);
  const ymd  = `${base.getUTCFullYear()}${String(base.getUTCMonth()+1).padStart(2,'0')}${String(base.getUTCDate()).padStart(2,'0')}`;
  return { baseDate: ymd, baseTime: `${String(baseHour).padStart(2,'0')}00` };
}

// ────────────────────────────────────────────────────────────────
// 중기예보 base_time  발표: 06:00 / 18:00  (10분 여유)
// ────────────────────────────────────────────────────────────────
export function getMidBaseTmFc() {
  const kst  = new Date(Date.now() + 9 * 3_600_000);
  const hour = kst.getUTCHours(), min = kst.getUTCMinutes();
  let hh = '0600', offset = 0;

  if (hour > 18 || (hour === 18 && min >= 10))      { hh = '1800'; offset = 0; }
  else if (hour > 6 || (hour === 6 && min >= 10))   { hh = '0600'; offset = 0; }
  else                                               { hh = '1800'; offset = -1; }

  const base = new Date(kst.getTime() + offset * 86_400_000);
  const ymd  = `${base.getUTCFullYear()}${String(base.getUTCMonth()+1).padStart(2,'0')}${String(base.getUTCDate()).padStart(2,'0')}`;
  return `${ymd}${hh}`;
}

// ────────────────────────────────────────────────────────────────
// Parse 단기예보 → DayWeather[]  (최대 4일)
// ────────────────────────────────────────────────────────────────
export function parseShortFcst(items: ApiItem[]): DayWeather[] {
  const by: Record<string, { tmx?: number; tmn?: number; sky?: number; pty?: number }> = {};

  for (const it of items) {
    const d = it.fcstDate;
    if (!by[d]) by[d] = {};
    if (it.category === 'TMX') by[d].tmx = parseFloat(it.fcstValue);
    if (it.category === 'TMN') by[d].tmn = parseFloat(it.fcstValue);
    if (it.category === 'SKY' && it.fcstTime === '1200') by[d].sky = parseInt(it.fcstValue);
    if (it.category === 'PTY' && it.fcstTime === '1200') by[d].pty = parseInt(it.fcstValue);
  }
  // fallback: first available SKY/PTY
  for (const it of items) {
    const d = it.fcstDate;
    if (it.category === 'SKY' && by[d]?.sky === undefined) by[d].sky = parseInt(it.fcstValue);
    if (it.category === 'PTY' && by[d]?.pty === undefined) by[d].pty = parseInt(it.fcstValue);
  }

  return Object.entries(by)
    .sort(([a],[b]) => a.localeCompare(b))
    .filter(([,v]) => v.tmx !== undefined && v.tmn !== undefined)
    .map(([date, v]) => ({
      date,
      maxTemp: v.tmx!,
      minTemp: v.tmn!,
      skyCode: v.sky ?? 1,
      ptyCode: v.pty ?? 0,
      source:  'short' as const,
    }));
}

// ────────────────────────────────────────────────────────────────
// 중기육상예보 날씨 텍스트 → skyCode / ptyCode
// ────────────────────────────────────────────────────────────────
function midWfToCode(wf: string): { skyCode: number; ptyCode: number } {
  if (wf.includes('눈/비') || wf.includes('비/눈')) return { skyCode: 4, ptyCode: 2 };
  if (wf.includes('눈'))   return { skyCode: 4, ptyCode: 3 };
  if (wf.includes('비'))   return { skyCode: 4, ptyCode: 1 };
  if (wf === '흐림')       return { skyCode: 4, ptyCode: 0 };
  if (wf.includes('구름많')) return { skyCode: 3, ptyCode: 0 };
  return { skyCode: 1, ptyCode: 0 };
}

// ────────────────────────────────────────────────────────────────
// Parse 중기예보 응답 → DayWeather[]
// tmFc 기준일로부터 day 3~7 (최대 5일)
// ────────────────────────────────────────────────────────────────
export function parseMidFcst(
  taItem:   Record<string, string | number>,  // getMidTa item
  landItem: Record<string, string>,           // getMidLandFcst item
  tmFc: string,                               // YYYYMMDDHHII
): DayWeather[] {
  const baseY = parseInt(tmFc.slice(0,4));
  const baseM = parseInt(tmFc.slice(4,6));
  const baseD = parseInt(tmFc.slice(6,8));
  const base  = new Date(Date.UTC(baseY, baseM-1, baseD));

  const result: DayWeather[] = [];

  for (let day = 3; day <= 7; day++) {
    const tMin = taItem[`taMin${day}`];
    const tMax = taItem[`taMax${day}`];
    if (tMin === undefined || tMax === undefined) continue;

    // 오전/오후 중 나쁜 쪽 우선
    const wfAm = landItem[`wf${day}Am`] ?? '';
    const wfPm = landItem[`wf${day}Pm`] ?? '';
    const wf   = wfAm.includes('비') || wfAm.includes('눈') ? wfAm : wfPm || wfAm;
    const { skyCode, ptyCode } = midWfToCode(wf);

    const d   = new Date(base.getTime() + day * 86_400_000);
    const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth()+1).padStart(2,'0')}${String(d.getUTCDate()).padStart(2,'0')}`;

    result.push({
      date: ymd,
      maxTemp: Number(tMax),
      minTemp: Number(tMin),
      skyCode, ptyCode,
      source: 'mid',
    });
  }
  return result;
}

// ────────────────────────────────────────────────────────────────
// Merge short + mid (단기 우선, 중기로 빈 날짜 채움) → 7일
// ────────────────────────────────────────────────────────────────
export function mergeForecasts(
  shortData: DayWeather[],
  midData:   DayWeather[],
): DayWeather[] {
  const map = new Map<string, DayWeather>();
  for (const d of shortData) map.set(d.date, d);
  for (const d of midData)   if (!map.has(d.date)) map.set(d.date, d);

  return [...map.values()]
    .sort((a,b) => a.date.localeCompare(b.date))
    .slice(0, 7);
}

// ────────────────────────────────────────────────────────────────
// Region codes for 중기예보  (regTaId / regLandId)
// ────────────────────────────────────────────────────────────────
export const REGION_CODES: Record<string, { regTaId: string; regLandId: string }> = {
  서울:  { regTaId: '11B10101', regLandId: '11B00000' },
  인천:  { regTaId: '11B20201', regLandId: '11B00000' },
  수원:  { regTaId: '11B20601', regLandId: '11B00000' },
  부산:  { regTaId: '11H20201', regLandId: '11H20000' },
  대구:  { regTaId: '11H10701', regLandId: '11H10000' },
  광주:  { regTaId: '11F20501', regLandId: '11F20000' },
  대전:  { regTaId: '11C20401', regLandId: '11C20000' },
  강릉:  { regTaId: '11D10401', regLandId: '11D10000' },
  제주:  { regTaId: '11G00201', regLandId: '11G00000' },
  default:{ regTaId: '11B10101', regLandId: '11B00000' }, // 서울 기본
};

// ────────────────────────────────────────────────────────────────
// 7일 샘플 데이터
// ────────────────────────────────────────────────────────────────
export function makeSampleData(): DayWeather[] {
  const today = new Date();
  return Array.from({ length: 7 }, (_, i) => {
    const d   = new Date(today.getTime() + i * 86_400_000);
    const ymd = `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
    const bases = [
      { maxTemp: 19, minTemp: 12, skyCode: 3, ptyCode: 0 },
      { maxTemp: 21, minTemp: 10, skyCode: 1, ptyCode: 0 },
      { maxTemp: 23, minTemp:  9, skyCode: 1, ptyCode: 0 },
      { maxTemp: 25, minTemp: 10, skyCode: 1, ptyCode: 0 },
      { maxTemp: 22, minTemp: 14, skyCode: 4, ptyCode: 1 },
      { maxTemp: 24, minTemp: 12, skyCode: 3, ptyCode: 0 },
      { maxTemp: 26, minTemp: 14, skyCode: 1, ptyCode: 0 },
    ];
    return { date: ymd, ...bases[i], source: 'short' as const };
  });
}
