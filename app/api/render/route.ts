import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import os from 'os';
import fs from 'fs/promises';
import { existsSync } from 'fs';

// These are server-only (Node.js) packages
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition, getCompositions } from '@remotion/renderer';
import type { DayWeather } from '@/lib/weatherUtils';

// Cache the bundle across requests during a dev session
let cachedBundleUrl: string | null = null;

async function getBundle(): Promise<string> {
  if (cachedBundleUrl && existsSync(cachedBundleUrl)) {
    return cachedBundleUrl;
  }

  // turbopackIgnore: true — path is intentionally dynamic (server-only)
  const entryPoint = path.join(/* turbopackIgnore: true */ process.cwd(), 'remotion', 'index.tsx');
  const bundleUrl  = await bundle({
    entryPoint,
    webpackOverride: (config) => config,
  });

  cachedBundleUrl = bundleUrl;
  return bundleUrl;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as {
      weatherData:  DayWeather[];
      locationName: string;
      dateLabel:    string;
      width:        number;
      height:       number;
      fps:          number;
      durationInFrames: number;
    };

    const {
      weatherData, locationName, dateLabel,
      width = 1280, height = 720,
      fps   = 30, durationInFrames = 180,
    } = body;

    // ── 1. Bundle the Remotion entry ─────────────────────────────
    const serveUrl = await getBundle();

    // ── 2. Pick composition id based on resolution ───────────────
    const compositionId = width >= 1920 ? 'WeatherVideoFHD' : 'WeatherVideoHD';

    // ── 3. Select & configure composition ────────────────────────
    const inputProps = { weatherData, locationName, dateLabel };

    const composition = await selectComposition({
      serveUrl,
      id: compositionId,
      inputProps,
    });

    // Override duration/fps from request
    const finalComposition = {
      ...composition,
      durationInFrames,
      fps,
      width,
      height,
    };

    // ── 4. Render to temp file ────────────────────────────────────
    const outputPath = path.join(os.tmpdir(), `weather-${Date.now()}.mp4`);

    await renderMedia({
      composition: finalComposition,
      serveUrl,
      codec: 'h264',
      outputLocation: outputPath,
      inputProps,
      timeoutInMilliseconds: 300_000,
      onProgress: ({ progress }) => {
        // logged to server console for visibility
        process.stdout.write(`\r[Remotion] Rendering: ${Math.round(progress * 100)}%`);
      },
    });
    process.stdout.write('\n');

    // ── 5. Stream the file back as a download ────────────────────
    const buffer = await fs.readFile(outputPath);
    await fs.unlink(outputPath).catch(() => {});

    const today = new Date();
    const ymd   = `${today.getFullYear()}${String(today.getMonth()+1).padStart(2,'0')}${String(today.getDate()).padStart(2,'0')}`;

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type':        'video/mp4',
        'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(`주간날씨_${locationName}_${ymd}`)}.mp4`,
        'Content-Length':      String(buffer.byteLength),
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Remotion render error]', message);

    if (message.includes('browser') || message.includes('Chrome') || message.includes('chromium')) {
      return NextResponse.json({
        error: 'Chrome/Chromium을 찾을 수 없습니다. 다음 명령어로 설치하세요:\n\nnpx remotion browser ensure',
      }, { status: 503 });
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
