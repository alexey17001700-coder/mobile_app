// Настоящая пружина — демпфированный осциллятор, а не CSS-эвристика.
//   x'' = (-k * (x - target) - c * v) / m
// Такой интегратор даёт инерцию и затухание: чем резче свайп, тем дальше улетает элемент.
export function springTo({
  from,
  to,
  stiffness = 180,
  damping = 24,
  mass = 1,
  onFrame,
  onDone
}) {
  let x = from
  let v = 0
  let raf = 0
  let stopped = false
  let last = performance.now()

  const step = (now) => {
    if (stopped) return
    const dt = Math.min((now - last) / 1000, 1 / 30)
    last = now

    const a = (-stiffness * (x - to) - damping * v) / mass
    v += a * dt
    x += v * dt

    if (onFrame) onFrame(x, v)

    if (Math.abs(x - to) < 0.5 && Math.abs(v) < 10) {
      if (onFrame) onFrame(to, 0)
      if (onDone) onDone()
      return
    }
    raf = requestAnimationFrame(step)
  }

  raf = requestAnimationFrame(step)

  return () => {
    stopped = true
    cancelAnimationFrame(raf)
  }
}
