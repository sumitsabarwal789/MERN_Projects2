import { useEffect, useState } from "react";

// Rough microphone loudness (0 to 1), sampled about ten times a second.
export function useAudioLevel(stream, isEnabled = true) {
  const [level, setLevel] = useState(0);
  const track = stream?.getAudioTracks()[0];

  useEffect(() => {
    if (!track || !isEnabled || typeof AudioContext === "undefined") return;
    const ctx = new AudioContext();
    const source = ctx.createMediaStreamSource(new MediaStream([track]));
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    source.connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    const id = setInterval(() => {
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (const v of data) sum += ((v - 128) / 128) ** 2;
      setLevel(Math.min(1, Math.sqrt(sum / data.length) * 4));
    }, 100);
    return () => {
      clearInterval(id);
      source.disconnect();
      ctx.close();
      setLevel(0);
    };
  }, [track, isEnabled]);

  return track && isEnabled ? level : 0;
}
