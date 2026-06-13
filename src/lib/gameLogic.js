import { COLS, ROWS, TETROMINOS, getRandomTetromino } from './constants';

export function createGameBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

export function checkCollision(board, piece, shape, row, col) {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c]) {
        const newRow = row + r;
        const newCol = col + c;
        if (newRow < 0 || newRow >= ROWS || newCol < 0 || newCol >= COLS || (newRow >= 0 && board[newRow][newCol])) {
          return true;
        }
      }
    }
  }
  return false;
}

export function rotate(shape) {
  const newShape = shape[0].map((_, i) => shape.map(row => row[i]).reverse());
  return newShape;
}

export function clearLines(board) {
  let linesCleared = 0;
  const newBoard = board.filter(row => {
    const isFull = row.every(cell => cell !== 0);
    if (isFull) linesCleared++;
    return !isFull;
  });
  while (newBoard.length < ROWS) {
    newBoard.unshift(Array(COLS).fill(0));
  }
  return { board: newBoard, linesCleared };
}

export function mergePiece(board, shape, row, col, color) {
  const newBoard = board.map(row => [...row]);
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c]) {
        newBoard[row + r][col + c] = color;
      }
    }
  }
  return newBoard;
}
