type Frame = (seconds: number) => void;

const listeners = new Set<Frame>();
let request = 0;
let previous = 0;

function tick(time: number) {
  request = 0;
  const seconds = previous ? Math.min((time - previous) / 1000, 0.05) : 0;
  previous = time;
  for (const frame of listeners) frame(seconds);
  if (listeners.size) request = requestAnimationFrame(tick);
}

export function subscribeFrame(frame: Frame) {
  listeners.add(frame);
  if (!request) request = requestAnimationFrame(tick);
  return () => {
    listeners.delete(frame);
    if (!listeners.size) {
      cancelAnimationFrame(request);
      request = 0;
      previous = 0;
    }
  };
}
