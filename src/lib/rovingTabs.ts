/**
 * Keyboard rule shared by every tab-like control (service tabs, approach stepper): arrows move,
 * Home and End jump, and the ends wrap. Returns the index to move to, or null when the key is not
 * one the control handles. `vertical` swaps which arrows move forward.
 */
export function nextTabIndex(
  current: number,
  count: number,
  key: string,
  orientation: 'horizontal' | 'vertical',
): number | null {
  if (count <= 0) return null
  const next = orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight'
  const prev = orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft'
  if (key === next) return (current + 1) % count
  if (key === prev) return (current - 1 + count) % count
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  return null
}
