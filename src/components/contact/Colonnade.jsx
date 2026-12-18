import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

const base = import.meta.env.BASE_URL + 'assets/colonnade';

export default function Colonnade() {
  const intro = useRef(null);
  const loop = useRef(null);
  const [source, setSource] = useState(null);
  const [entering, setEntering] = useState(true);
  const [playing, setPlaying] = useState(null);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const portrait = window.matchMedia('(orientation: portrait)');
    const connection = navigator.connection;
    function select() {
      const enabled = motion.matches && !connection?.saveData;
      setSource(enabled ? base + (portrait.matches ? '-portrait' : '') : null);
    }
    select();
    const inputs = [motion, portrait, connection];
    inputs.forEach(input => input?.addEventListener('change', select));
    return () => inputs.forEach(input => input?.removeEventListener('change', select));
  }, []);

  useEffect(() => {
    const video = entering ? intro.current : loop.current;
    if (!video) return;
    function sync() {
      if (paused || document.hidden) {
        video.pause();
        return;
      }
      video.play().catch(error => {
        // A user gesture may be required in low power mode.
        if (error.name === 'NotAllowedError') setPaused(true);
      });
    }
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      document.removeEventListener('visibilitychange', sync);
      video.pause();
    };
  }, [source, paused, entering, failed]);

  const enabled = source && !failed;
  return (
    <>
      <div className="contact-scene" aria-hidden="true">
        {enabled && (
          <>
            {/* Hold the last intro frame until the loop actually starts, then release it. */}
            {playing !== 'loop' && (
              <video ref={intro} src={source + '-intro.mp4'} muted playsInline
                className={playing === 'intro' ? 'is-playing' : ''}
                onPlaying={() => setPlaying('intro')}
                onEnded={() => setEntering(false)}
                onError={() => setEntering(false)} />
            )}
            {/* Give the intro the first request, then buffer the repeating clip behind it. */}
            {(playing || !entering) && (
              <video ref={loop} src={source + '.mp4'} muted playsInline loop preload="auto"
                className={playing === 'loop' ? 'is-playing' : ''}
                onPlaying={() => setPlaying('loop')}
                onError={() => setFailed(true)} />
            )}
          </>
        )}
      </div>
      {enabled && (
        <button type="button" className="contact-motion"
          aria-label={paused ? 'Play background video' : 'Pause background video'}
          onClick={() => setPaused(value => !value)}>
          {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
        </button>
      )}
    </>
  );
}
