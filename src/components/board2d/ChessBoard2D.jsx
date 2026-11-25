import React, { useState, useMemo } from 'react';
import { ChessPieceSVG } from './ChessPieces';
import { sounds } from '../../audio/soundSystem';

export const BOARD_THEMES = {
  chess_green: {
    id: 'chess_green',
    name: 'Chess.com Green',
    light: '#eeeed2',
    dark: '#769656',
    border: '#3b4b2b',
    lastMove: 'rgba(247, 247, 105, 0.6)',
    selected: 'rgba(187, 203, 43, 0.75)',
    moveDot: 'rgba(0, 0, 0, 0.2)',
    captureRing: 'rgba(0, 0, 0, 0.25)',
  },
  wood: {
    id: 'wood',
    name: 'Classic Walnut',
    light: '#f0d9b5',
    dark: '#b58863',
    border: '#4a2f1c',
    lastMove: 'rgba(215, 185, 95, 0.6)',
    selected: 'rgba(185, 145, 75, 0.75)',
    moveDot: 'rgba(60, 40, 20, 0.24)',
    captureRing: 'rgba(60, 40, 20, 0.3)',
  },
  slate: {
    id: 'slate',
    name: 'Modern Slate',
    light: '#dee3e6',
    dark: '#8ca2ad',
    border: '#475569',
    lastMove: 'rgba(190, 220, 245, 0.6)',
    selected: 'rgba(125, 175, 215, 0.75)',
    moveDot: 'rgba(30, 41, 59, 0.22)',
    captureRing: 'rgba(30, 41, 59, 0.28)',
  },
  dark_neon: {
    id: 'dark_neon',
    name: 'Obsidian Neon',
    light: '#2a1a3e',
    dark: '#140c20',
    border: '#ff3b00',
    lastMove: 'rgba(255, 85, 0, 0.45)',
    selected: 'rgba(255, 0, 127, 0.6)',
    moveDot: 'rgba(255, 85, 0, 0.5)',
    captureRing: 'rgba(255, 0, 127, 0.6)',
  },
};

export function ChessBoard2D({
  game,
  selectedSquare,
  legalMoves = [],
  lastMove = null,
  kingInCheckPos = null,
  themeKey = 'chess_green',
  isFlipped = false,
  onSquareClick,
  onMakeMove,
}) {
  const [draggedFrom, setDraggedFrom] = useState(null);
  const [pendingPromotion, setPendingPromotion] = useState(null);

  const activeTheme = BOARD_THEMES[themeKey] || BOARD_THEMES.chess_green;

  // Board orientation mappings
  const rows = isFlipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const cols = isFlipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

  // Check if a square has a legal move
  const getMoveForSquare = (row, col) => {
    return legalMoves.find(m => m.to.row === row && m.to.col === col);
  };

  // Click handler
  const handleCellClick = (row, col) => {
    if (pendingPromotion) return;

    // Check if clicking on promotion square
    if (selectedSquare) {
      const movingPiece = game.board[selectedSquare.row][selectedSquare.col];
      const targetMove = legalMoves.find(m => m.to.row === row && m.to.col === col);

      if (targetMove && movingPiece && movingPiece.type === 'p' && (row === 0 || row === 7)) {
        // Show promotion chooser
        setPendingPromotion({ move: targetMove, color: movingPiece.color, row, col });
        return;
      }
    }

    onSquareClick(row, col);
  };

  // Promotion piece selection
  const handleSelectPromotion = (pieceType) => {
    if (!pendingPromotion) return;
    const { move } = pendingPromotion;
    setPendingPromotion(null);
    if (onMakeMove) {
      onMakeMove(move, pieceType);
    } else {
      // Fallback: standard square click
      onSquareClick(move.to.row, move.to.col);
    }
  };

  // HTML5 Drag and Drop handlers
  const handleDragStart = (e, row, col) => {
    const piece = game.getPiece(row, col);
    if (!piece || piece.color !== game.activeColor) {
      e.preventDefault();
      return;
    }
    setDraggedFrom({ row, col });
    onSquareClick(row, col);
    e.dataTransfer.effectAllowed = 'move';
    try {
      e.dataTransfer.setData('text/plain', `${row},${col}`);
    } catch (_) {}
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, row, col) => {
    e.preventDefault();
    if (!draggedFrom) return;
    handleCellClick(row, col);
    setDraggedFrom(null);
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        maxWidth: 'min(78vh, 78vw, 680px)',
        maxHeight: 'min(78vh, 78vw, 680px)',
        aspectRatio: '1 / 1',
        margin: '0 auto',
        userSelect: 'none',
        borderRadius: '6px',
        overflow: 'hidden',
        boxShadow: '0 12px 36px rgba(0,0,0,0.6), 0 2px 8px rgba(0,0,0,0.4)',
        border: `3px solid ${activeTheme.border}`,
        display: 'grid',
        gridTemplateRows: 'repeat(8, 1fr)',
        gridTemplateColumns: 'repeat(8, 1fr)',
        touchAction: 'none',
      }}
    >
      {rows.map((row, rIdx) =>
        cols.map((col, cIdx) => {
          const isLight = (row + col) % 2 === 0;
          const squareBg = isLight ? activeTheme.light : activeTheme.dark;
          const piece = game.board[row][col];

          const isSelected = selectedSquare && selectedSquare.row === row && selectedSquare.col === col;
          const isLastMove = lastMove && ((lastMove.from.row === row && lastMove.from.col === col) || (lastMove.to.row === row && lastMove.to.col === col));
          const isKingInCheck = kingInCheckPos && kingInCheckPos.row === row && kingInCheckPos.col === col;
          const legalMove = getMoveForSquare(row, col);

          // Coordinate label visibility
          // File letters along bottom edge (last visual row)
          const showFileLabel = rIdx === 7;
          // Rank numbers along left edge (first visual column)
          const showRankLabel = cIdx === 0;

          // Coordinate text color inverts with square
          const labelColor = isLight ? activeTheme.dark : activeTheme.light;

          return (
            <div
              key={`sq-${row}-${col}`}
              onClick={() => handleCellClick(row, col)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, row, col)}
              style={{
                position: 'relative',
                width: '100%',
                height: '100%',
                backgroundColor: squareBg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: piece && piece.color === game.activeColor ? 'grab' : legalMove ? 'pointer' : 'default',
                transition: 'background-color 0.15s ease',
              }}
            >
              {/* Highlight: Last Move */}
              {isLastMove && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: activeTheme.lastMove,
                    pointerEvents: 'none',
                    zIndex: 1,
                  }}
                />
              )}

              {/* Highlight: Selected Square */}
              {isSelected && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: activeTheme.selected,
                    pointerEvents: 'none',
                    zIndex: 2,
                  }}
                />
              )}

              {/* Highlight: King in Check */}
              {isKingInCheck && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'radial-gradient(ellipse at center, rgba(255, 0, 0, 0.9) 0%, rgba(235, 10, 10, 0.5) 45%, rgba(180, 0, 0, 0) 90%)',
                    pointerEvents: 'none',
                    zIndex: 2,
                    animation: 'pulse 1.2s infinite ease-in-out',
                  }}
                />
              )}

              {/* Legal Move Indicators (Chess.com Style) */}
              {legalMove && !piece && (
                <div
                  style={{
                    position: 'absolute',
                    width: '28%',
                    height: '28%',
                    borderRadius: '50%',
                    backgroundColor: activeTheme.moveDot,
                    zIndex: 3,
                    pointerEvents: 'none',
                    transition: 'transform 0.15s ease',
                  }}
                />
              )}

              {legalMove && piece && (
                <div
                  style={{
                    position: 'absolute',
                    inset: '2px',
                    borderRadius: '50%',
                    border: `5px solid ${activeTheme.captureRing}`,
                    boxSizing: 'border-box',
                    zIndex: 3,
                    pointerEvents: 'none',
                  }}
                />
              )}

              {/* Chess Piece Vector */}
              {piece && (
                <div
                  draggable={piece.color === game.activeColor}
                  onDragStart={(e) => handleDragStart(e, row, col)}
                  style={{
                    position: 'relative',
                    width: '88%',
                    height: '88%',
                    zIndex: 4,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'transform 0.12s ease',
                    transform: isSelected ? 'scale(1.08)' : 'scale(1)',
                  }}
                >
                  <ChessPieceSVG type={piece.type} color={piece.color} />
                </div>
              )}

              {/* Chess.com Coordinate Labels */}
              {showRankLabel && (
                <span
                  style={{
                    position: 'absolute',
                    top: '3px',
                    left: '5px',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    color: labelColor,
                    fontFamily: 'var(--font-main, sans-serif)',
                    lineHeight: 1,
                    pointerEvents: 'none',
                    zIndex: 5,
                    opacity: 0.9,
                  }}
                >
                  {ranks[row]}
                </span>
              )}

              {showFileLabel && (
                <span
                  style={{
                    position: 'absolute',
                    bottom: '3px',
                    right: '5px',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    color: labelColor,
                    fontFamily: 'var(--font-main, sans-serif)',
                    lineHeight: 1,
                    pointerEvents: 'none',
                    zIndex: 5,
                    opacity: 0.9,
                  }}
                >
                  {files[col]}
                </span>
              )}
            </div>
          );
        })
      )}

      {/* Pawn Promotion Modal (Chess.com Style popup right on the board) */}
      {pendingPromotion && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            backdropFilter: 'blur(3px)',
            zIndex: 50,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onClick={() => setPendingPromotion(null)}
        >
          <div
            style={{
              background: '#1e1c18',
              border: '2px solid var(--accent-dragonfruit, #ff5500)',
              borderRadius: '14px',
              padding: '16px 20px',
              boxShadow: '0 16px 40px rgba(0,0,0,0.8)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ color: '#fff', fontSize: '0.95rem', fontWeight: 800, letterSpacing: '0.5px' }}>
              Promote Pawn To:
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              {['q', 'n', 'r', 'b'].map((pType) => (
                <button
                  key={pType}
                  onClick={() => handleSelectPromotion(pType)}
                  style={{
                    width: '64px',
                    height: '64px',
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.15s ease',
                    padding: '6px',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.1)';
                    e.currentTarget.style.background = 'rgba(255, 85, 0, 0.25)';
                    e.currentTarget.style.borderColor = 'var(--accent-dragonfruit, #ff5500)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                    e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
                  }}
                >
                  <ChessPieceSVG type={pType} color={pendingPromotion.color} size="100%" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
