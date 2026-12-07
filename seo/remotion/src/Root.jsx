import React from 'react'
import { Composition } from 'remotion'
import { AreesReel } from './Reel.jsx'

export const RemotionRoot = () => {
  return (
    <Composition
      id="AreesReel"
      component={AreesReel}
      durationInFrames={600}
      fps={30}
      width={1080}
      height={1920}
    />
  )
}
