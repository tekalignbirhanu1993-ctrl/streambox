import React from "react";

export default function DemoVideoPlayer() {
  return (
    <section
      className="demo-player-section"
      id="demo-player"
      aria-labelledby="demo-player-title"
    >
      <h2 className="row-title" id="demo-player-title">
        Video Playback Demo
      </h2>
      <video className="demo-video" controls playsInline preload="metadata">
        <source
          src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
          type="video/mp4"
        />
        <track
          kind="captions"
          src="/subtitles/flower-demo-en.vtt"
          srcLang="en"
          label="English (demo)"
          default
        />
        Your browser does not support HTML video.
      </video>
      <p className="demo-player-note">
        CC0 sample clip from MDN. Use the CC button in the player for English
        demo captions.
      </p>
    </section>
  );
}
