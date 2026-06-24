import { NextRequest, NextResponse } from 'next/server';
import {
  getShortBaseDateTime,
  getMidBaseTmFc,
  parseShortFcst,
  parseMidFcst,
  mergeForecasts,
  REGION_CODES,
  makeSampleData,
} from '@/lib/weatherUtils';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const nx      = searchParams.get('nx')   || '60';
  const ny      = searchParams.get('ny')   || '127';
  const locName = searchParams.get('name') || '서울';

  const API_KEY = process.env.WEATHER_API_KEY;
  if (!API_KEY) {
    return NextResponse.json({ data: makeSampleData(), source: 'sample' });
  }

  const key = encodeURIComponent(API_KEY);
  const { regTaId, regLandId } = REGION_CODES[locName] ?? REGION_CODES['default'];

  // ── 1. 단기예보 (오늘 ~ +3일) ──────────────────────────────────
  const { baseDate, baseTime } = getShortBaseDateTime();
  const shortUrl =
    `https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getVilageFcst` +
    `?serviceKey=${key}&pageNo=1&numOfRows=2000&dataType=JSON` +
    `&base_date=${baseDate}&base_time=${baseTime}&nx=${nx}&ny=${ny}`;

  // ── 2. 중기기온 (day 3~10) ─────────────────────────────────────
  const tmFc = getMidBaseTmFc();
  const midTaUrl =
    `https://apis.data.go.kr/1360000/MidFcstInfoService/getMidTa` +
    `?serviceKey=${key}&pageNo=1&numOfRows=10&dataType=JSON&regId=${regTaId}&tmFc=${tmFc}`;

  // ── 3. 중기육상예보 (day 3~7) ──────────────────────────────────
  const midLandUrl =
    `https://apis.data.go.kr/1360000/MidFcstInfoService/getMidLandFcst` +
    `?serviceKey=${key}&pageNo=1&numOfRows=10&dataType=JSON&regId=${regLandId}&tmFc=${tmFc}`;

  try {
    const [shortRes, midTaRes, midLandRes] = await Promise.all([
      fetch(shortUrl,   { next: { revalidate: 3600 } }),
      fetch(midTaUrl,   { next: { revalidate: 3600 } }),
      fetch(midLandUrl, { next: { revalidate: 3600 } }),
    ]);

    const [shortJson, midTaJson, midLandJson] = await Promise.all([
      shortRes.json(),
      midTaRes.json(),
      midLandRes.json(),
    ]);

    // Parse short-term
    const shortItems = shortJson?.response?.body?.items?.item;
    const shortData  = Array.isArray(shortItems) ? parseShortFcst(shortItems) : [];

    // Parse mid-term
    const midTaItem   = midTaJson?.response?.body?.items?.item?.[0]   ?? {};
    const midLandItem = midLandJson?.response?.body?.items?.item?.[0] ?? {};
    const midData     = parseMidFcst(midTaItem, midLandItem, tmFc);

    const merged = mergeForecasts(shortData, midData);

    if (merged.length === 0) {
      return NextResponse.json({ data: makeSampleData(), source: 'sample' });
    }

    return NextResponse.json({ data: merged, source: 'api' });
  } catch {
    return NextResponse.json({ data: makeSampleData(), source: 'sample' });
  }
}
