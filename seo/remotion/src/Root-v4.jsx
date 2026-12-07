import React from 'react'
import { Composition } from 'remotion'
import { AreesReelLinks } from './Reel-v4.jsx'

export const RemotionRootV4 = () => {
  return (
    <Composition
      id="AreesReelLinks"
      component={AreesReelLinks}
      durationInFrames={600}
      fps={30}
      width={1080}
      height={1920}
    />
  )
}
