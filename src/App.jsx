import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

const SIZE = 4;

const emptyBoard = () =>
  Array(SIZE).fill(0).map(() => Array(SIZE).fill(0));

const clone = (b) => b.map(row => [...row]);

const addRandom = (board) => {
  const empty = [];
  board.forEach((row, i) =>
    row.forEach((v, j) => {
      if (v === 0) empty.push([i, j]);
    })
  );
  if (empty.length === 0) return;
  const [i, j] = empty[Math.floor(Math.random() * empty.length)];
  board[i][j] = Math.random() > 0.9 ? 4 : 2;
};

const slide = (row) => {
  let arr = row.filter(val => val !== 0);
  let score = 0;
  for (let i = 0; i < arr.length - 1; i++) {
    if (arr[i] === arr[i + 1]) {
      arr[i] *= 2;
      score += arr[i];
      arr[i + 1] = 0;
    }
  }
  arr = arr.filter(val => val !== 0);
  while (arr.length < SIZE) arr.push(0);
  return { row: arr, score };
};

const rotate = (board) => {
  const newBoard = emptyBoard();
  for (let i = 0; i < SIZE; i++) {
    for (let j = 0; j < SIZE; j++) {
      newBoard[j][SIZE - 1 - i] = board[i][j];
    }
  }
  return newBoard;
};

export default function Game2048() {
  const [board, setBoard] = useState(emptyBoard());
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState("playing");

  const initGame = useCallback(() => {
    const b = emptyBoard();
    addRandom(b);
    addRandom(b);
    setBoard(b);
    setScore(0);
    setStatus("playing");
  }, []);

  useEffect(() => {
    initGame();
  }, [initGame]);

  const canMove = (b) => {
    for (let i = 0; i < SIZE; i++) {
      for (let j = 0; j < SIZE; j++) {
        if (b[i][j] === 0) return true;
        if (j < SIZE - 1 && b[i][j] === b[i][j + 1]) return true;
        if (i < SIZE - 1 && b[i][j] === b[i + 1][j]) return true;
      }
    }
    return false;
  };

  const move = (direction) => {
    if (status !== "playing") return;
    let newBoard = clone(board);
    let moveScore = 0;

    for (let i = 0; i < direction; i++) newBoard = rotate(newBoard);
    newBoard = newBoard.map(row => {
      const { row: newRow, score: s } = slide(row);
      moveScore += s;
      return newRow;
    });
    for (let i = 0; i < (4 - direction) % 4; i++) newBoard = rotate(newBoard);

    if (JSON.stringify(board) !== JSON.stringify(newBoard)) {
      addRandom(newBoard);
      setBoard(newBoard);
      setScore(s => s + moveScore);
      if (newBoard.flat().includes(2048)) setStatus("won");
      else if (!canMove(newBoard)) setStatus("lost");
    }
  };

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "ArrowLeft")  move(0);
      if (e.key === "ArrowUp")    move(3);
      if (e.key === "ArrowRight") move(2);
      if (e.key === "ArrowDown")  move(1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [board, status]);

  return (
    <div className="game-wrapper">
      <div className="game-header">
        <div className="title-container">
          <h1 className="game-title">2048</h1>
          <div className="score-container">
            <span className="score-label">SCORE</span>
            <span className="score-value">{score}</span>
          </div>
        </div>
        <div className="controls">
          <button className="restart-button" onClick={initGame}>New Game</button>
        </div>
      </div>

      <div className="grid-container">
        {Array.from({ length: 16 }).map((_, i) => (
          <div key={`bg-${i}`} className="cell empty"></div>
        ))}

        {board.map((row, i) =>
          row.map((cell, j) => (
            cell !== 0 && (
              <motion.div
                key={`${i}-${j}-${cell}`} 
                layout
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 350, damping: 25 }}
                className={`cell tile value-${cell}`}
                style={{
                  gridRowStart: i + 1,
                  gridColumnStart: j + 1,
                }}
              >
                {cell}
              </motion.div>
            )
          ))
        )}
        
        <AnimatePresence>
          {status !== "playing" && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="game-overlay"
            >
              <h2 className="status-message">
                {status === "won" ? "You Win!" : "Game Over!"}
              </h2>
              <button className="retry-button" onClick={initGame}>Try Again</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}