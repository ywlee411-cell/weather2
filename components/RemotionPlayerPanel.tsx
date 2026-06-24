'use client';

import { Player } from '@remotion/player';
import { WeatherScene } from '@/remotion/WeatherScene';
import type { DayWeather } from '@/lib/weatherUtils';

interface Props {
  weatherData:      DayWeather[];
  locationName:     string;
  dateLabel:        string;
  fps:              number;
  durationInFrames: number;
}

export default function RemotionPlayerPanel({ weatherData, locationName, dateLabel, fps, durationInFrames }: Props) {
  return (
    <div className="w-full p-4">
      <Player
        component={WeatherScene}
        inputProps={{ weatherData, locationName, dateLabel }}
        durationInFrames={durationInFrames}
        compositionWidth={1280}
        compositionHeight={720}
        fps={fps}
        style={{ width: '100%', borderRadius: 12 }}
        controls
        loop
        autoPlay
        showPosterWhenPaused={false}
        clickToPlay
      />
      <p className="text-white/30 text-xs text-center mt-2">
        위의 플레이어는 Remotion 실시간 렌더링입니다 — &ldquo;Remotion 렌더&rdquo; 버튼으로 동일한 영상을 MP4로 저장하세요.
      </p>
    </div>
  );
}
