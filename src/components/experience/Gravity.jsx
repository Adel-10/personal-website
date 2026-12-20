import { useLayoutEffect, useRef } from 'react';
import { createGravity } from './gravity.js';

export default function Gravity({ field }) {
  const canvas = useRef(null);
  useLayoutEffect(() => createGravity(canvas.current, field.current), [field]);
  return <canvas ref={canvas} />;
}
