export const GRID_SIZE = 101

export function gridToWorld(col, row) {
  return {
    x: col - GRID_SIZE / 2 + 0.5,
    z: row - GRID_SIZE / 2 + 0.5,
  }
}

export function inBounds(col, row) {
  return col >= 0 && col < GRID_SIZE && row >= 0 && row < GRID_SIZE
}
