import React from 'react';
import {Composition} from 'remotion';
import {ParfumAd} from './ParfumAd';
import {W, H, FPS, DURATION} from './theme';

export const Root: React.FC = () => (
  <Composition
    id="ParfumAd"
    component={ParfumAd}
    durationInFrames={DURATION}
    fps={FPS}
    width={W}
    height={H}
  />
);
