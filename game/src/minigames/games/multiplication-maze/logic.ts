export interface MazeCoord {
  r: number
  c: number
}

export interface MazeConfig {
  rows: number
  cols: number
  /** null = wall, number = tile value */
  grid: readonly (readonly (number | null)[])[]
  start: MazeCoord
  goal: MazeCoord
  divisor: number
}

export function isAdjacentCoord(a: MazeCoord, b: MazeCoord): boolean {
  return Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1
}

export function isValidMazeCell(value: number | null, divisor: number): boolean {
  return value !== null && value > 0 && value % divisor === 0
}

export function hasValidMazePath(maze: MazeConfig): boolean {
  const { rows, cols, grid, start, goal, divisor } = maze
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false))
  const queue: MazeCoord[] = [start]
  visited[start.r][start.c] = true

  const dirs = [
    { r: -1, c: 0 },
    { r: 1, c: 0 },
    { r: 0, c: -1 },
    { r: 0, c: 1 },
  ]

  while (queue.length > 0) {
    const cur = queue.shift()!
    if (cur.r === goal.r && cur.c === goal.c) return true
    for (const d of dirs) {
      const nr = cur.r + d.r
      const nc = cur.c + d.c
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || visited[nr][nc]) continue
      if (isValidMazeCell(grid[nr][nc], divisor)) {
        visited[nr][nc] = true
        queue.push({ r: nr, c: nc })
      }
    }
  }
  return false
}
