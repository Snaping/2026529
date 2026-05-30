import { useMemo } from 'react'

interface Point {
  x: number
  y: number
}

function rot(n: number, x: number, y: number, rx: number, ry: number): [number, number] {
  if (ry === 0) {
    if (rx === 1) {
      x = n - 1 - x
      y = n - 1 - y
    }
    return [y, x]
  }
  return [x, y]
}

function d2xy(n: number, d: number): [number, number] {
  let x = 0
  let y = 0
  let t = d
  for (let s = 1; s < n; s *= 2) {
    const rx = 1 & (Math.floor(t / 2))
    const ry = 1 & (t ^ rx)
    const rotated = rot(s, x, y, rx, ry)
    x = rotated[0]
    y = rotated[1]
    x += s * rx
    y += s * ry
    t = Math.floor(t / 4)
  }
  return [x, y]
}

export function useHilbertCurve(order: number) {
  const points = useMemo<Point[]>(() => {
    const n = Math.pow(2, order)
    const total = n * n
    const result: Point[] = new Array(total)
    for (let i = 0; i < total; i++) {
      const [x, y] = d2xy(n, i)
      result[i] = { x, y }
    }
    return result
  }, [order])

  const gridSize = useMemo(() => Math.pow(2, order), [order])
  const totalSegments = useMemo(() => points.length - 1, [points])

  return { points, gridSize, totalSegments }
}
