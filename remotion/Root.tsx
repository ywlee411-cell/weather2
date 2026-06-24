import React from 'react';
import { Composition } from 'remotion';
import { WeatherScene } from './WeatherScene';
import type { WeatherSceneProps } from './WeatherScene';
import { makeSampleData } from '../lib/weatherUtils';

const sample = makeSampleData();

// Remotion's LooseComponentType uses Record<string,unknown> — bridge with wrapper
const SceneWrapper: React.FC<Record<string, unknown>> = (props) =>
  <WeatherScene {...(props as unknown as WeatherSceneProps)} />;

const DEFAULT_PROPS: WeatherSceneProps = {
  weatherData:  sample,
  locationName: '서울',
  dateLabel:    '2026년 6월 24일 (수)',
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="WeatherVideoHD"
      component={SceneWrapper}
      durationInFrames={180}
      fps={30}
      width={1280}
      height={720}
      defaultProps={DEFAULT_PROPS as unknown as Record<string, unknown>}
    />
    <Composition
      id="WeatherVideoFHD"
      component={SceneWrapper}
      durationInFrames={180}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={DEFAULT_PROPS as unknown as Record<string, unknown>}
    />
  </>
);
