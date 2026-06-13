export const COLS = 10;
export const ROWS = 20;
export const BLOCK_SIZE = 30;

export const TETROMINOS = {
  I: { shape: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]], color: '#00e5ff' },
  J: { shape: [[1, 0, 0], [1, 1, 1], [0, 0, 0]], color: '#2979ff' },
  L: { shape: [[0, 0, 1], [1, 1, 1], [0, 0, 0]], color: '#ff9100' },
  O: { shape: [[1, 1], [1, 1]], color: '#ffea00' },
  S: { shape: [[0, 1, 1], [1, 1, 0], [0, 0, 0]], color: '#00e676' },
  T: { shape: [[0, 1, 0], [1, 1, 1], [0, 0, 0]], color: '#d500f9' },
  Z: { shape: [[1, 1, 0], [0, 1, 1], [0, 0, 0]], color: '#ff1744' },
};

export const getRandomTetromino = () => {
  const keys = Object.keys(TETROMINOS);
  const key = keys[Math.floor(Math.random() * keys.length)];
  return { ...TETROMINOS[key], type: key };
};
