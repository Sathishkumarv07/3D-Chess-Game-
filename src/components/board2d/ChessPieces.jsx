import React from 'react';

/**
 * Standard Vector SVG Chess Pieces (Chess.com / Staunton style)
 * Clean, high-contrast, scalable vector graphics.
 */

export function ChessPieceSVG({ type, color, size = '100%', style = {} }) {
  const isWhite = color === 'w';
  const key = `${color}${type.toLowerCase()}`;

  const renderContent = () => {
    switch (type.toLowerCase()) {
      case 'k': // King
        return isWhite ? (
          <g fill="none" fillRule="evenodd" stroke="#111" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22.5 11.63V6M20 8h5" strokeLinejoin="miter" strokeWidth="1.8" />
            <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#ffffff" strokeLinecap="butt" strokeLinejoin="miter" />
            <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V23.5c-2.5-7.5-12-10.5-16-4-3 6 6 10.5 6 10.5v7z" fill="#ffffff" />
            <path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" />
          </g>
        ) : (
          <g fill="none" fillRule="evenodd" stroke="#111" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22.5 11.63V6" strokeLinejoin="miter" stroke="#222" strokeWidth="1.8" />
            <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#2b2827" strokeLinecap="butt" strokeLinejoin="miter" />
            <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V23.5c-2.5-7.5-12-10.5-16-4-3 6 6 10.5 6 10.5v7z" fill="#2b2827" />
            <path d="M20 8h5" strokeLinejoin="miter" stroke="#222" strokeWidth="1.8" />
            <path d="M32 29.5s8.5-4 6.03-9.65C34.15 14 25 18 22.5 24.5l.01-1C20 17 10.85 14 6.97 19.85c-2.47 5.65 6.03 9.65 6.03 9.65" stroke="#fff" />
            <path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" stroke="#fff" />
          </g>
        );

      case 'q': // Queen
        return isWhite ? (
          <g fill="#ffffff" fillRule="evenodd" stroke="#111" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zm16.5-4.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zm16.5 4.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zm-8.5-3a2 2 0 1 1-4 0 2 2 0 1 1 4 0zm-16 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0z" />
            <path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11-6-19-6 19-7-11 2 12z" strokeLinecap="butt" />
            <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
            <path d="M11 38.5a35 35 1 0 0 23 0" fill="none" strokeLinecap="butt" />
            <path d="M11 29a35 35 1 0 1 23 0m-21.5 2.5h20m-21 3a35 35 1 0 0 22 0m-23 3a35 35 1 0 0 24 0" fill="none" />
          </g>
        ) : (
          <g fill="#2b2827" fillRule="evenodd" stroke="#111" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zm16.5-4.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zm16.5 4.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zm-8.5-3a2 2 0 1 1-4 0 2 2 0 1 1 4 0zm-16 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0z" />
            <path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11-6-19-6 19-7-11 2 12z" strokeLinecap="butt" />
            <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
            <path d="M11.5 30c3.5-1 18.5-1 22 0m-21.5 3.5c4-1 15.5-1 19.5 0m-20.5 3.5c4-1 17.5-1 21.5 0" fill="none" stroke="#fff" />
          </g>
        );

      case 'r': // Rook
        return isWhite ? (
          <g fill="#ffffff" fillRule="evenodd" stroke="#111" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 39h27v-3H9v3zm3-3v-4.5h21V36H12zm2-4.5c0-4 1.5-6 1.5-6h14s1.5 2 1.5 6H14z" strokeLinecap="butt" />
            <path d="M14 25.5v-6h17v6H14zm-3-6h23v-6H11v6zm0-6V9h4v2h5V9h5v2h5V9h4v4.5H11z" strokeLinecap="butt" />
            <path d="M12 35.5h21m-20-4h19m-18-6h17m-20-6h23" fill="none" />
          </g>
        ) : (
          <g fill="#2b2827" fillRule="evenodd" stroke="#111" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 39h27v-3H9v3zm3.5-7 1.5-2.5h17l1.5 2.5H12.5zm-.5 4v-4h21v4H12z" strokeLinecap="butt" />
            <path d="M14 29.5v-13h17v13H14zm-3-13h23v-5H11v5zm0-5V6h4v2h5V6h5v2h5V6h4v5.5H11z" strokeLinecap="butt" />
            <path d="M12 35.5h21m-20-4h19m-17-2.5v-11m15 0v11m-16-1.5h17m-17-7.5h17m-19-4h21" fill="none" stroke="#fff" />
          </g>
        );

      case 'b': // Bishop
        return isWhite ? (
          <g fill="none" fillRule="evenodd" stroke="#111" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <g fill="#ffffff" strokeLinecap="butt">
              <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z" />
              <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
              <path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z" />
            </g>
            <path d="M17.5 26h10M15 30h15m-7.5-14.5v5m-3-2.5h6" strokeLinejoin="miter" />
          </g>
        ) : (
          <g fill="none" fillRule="evenodd" stroke="#111" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <g fill="#2b2827" strokeLinecap="butt">
              <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z" />
              <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
              <path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z" />
            </g>
            <path d="M17.5 26h10M15 30h15m-7.5-14.5v5m-3-2.5h6" stroke="#fff" strokeLinejoin="miter" />
          </g>
        );

      case 'n': // Knight
        return isWhite ? (
          <g fill="none" fillRule="evenodd" stroke="#111" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="#ffffff" />
            <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0-.632.748-1 1-.5.5-1.5 1.5-1.5 1.5-2.5-2.5 3-7 5-8.5 2-1.5 6.5-2 6.5-2 1.5-3 1-5 1.5-6.5 1.5 1.5 2.5 3 2.5 5z" fill="#ffffff" />
            <path d="M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0zm5.5-14a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0z" fill="#000" />
            <path d="M24.55 10.4s-1.85 4.54-5.3 5.3" strokeLinecap="butt" />
          </g>
        ) : (
          <g fill="none" fillRule="evenodd" stroke="#111" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="#2b2827" />
            <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0-.632.748-1 1-.5.5-1.5 1.5-1.5 1.5-2.5-2.5 3-7 5-8.5 2-1.5 6.5-2 6.5-2 1.5-3 1-5 1.5-6.5 1.5 1.5 2.5 3 2.5 5z" fill="#2b2827" />
            <path d="M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0zm5.5-14a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0z" fill="#fff" />
            <path d="M24.55 10.4s-1.85 4.54-5.3 5.3M17 18.5s2 1.5 4 1m-5 4s1.5 1 3 1" stroke="#fff" strokeLinecap="butt" />
          </g>
        );

      case 'p': // Pawn
      default:
        return isWhite ? (
          <g fill="none" fillRule="evenodd" stroke="#111" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38-1.95 1.12-3.28 3.21-3.28 5.62 0 2.03.93 3.84 2.38 5.06l-2.88 11.94h14l-2.88-11.94c1.45-1.22 2.38-3.03 2.38-5.06 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#ffffff" />
          </g>
        ) : (
          <g fill="none" fillRule="evenodd" stroke="#111" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38-1.95 1.12-3.28 3.21-3.28 5.62 0 2.03.93 3.84 2.38 5.06l-2.88 11.94h14l-2.88-11.94c1.45-1.22 2.38-3.03 2.38-5.06 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#2b2827" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 45 45"
      width={size}
      height={size}
      style={{
        display: 'block',
        filter: isWhite
          ? 'drop-shadow(0 2px 3px rgba(0,0,0,0.35))'
          : 'drop-shadow(0 2px 3px rgba(0,0,0,0.5))',
        userSelect: 'none',
        pointerEvents: 'none',
        ...style,
      }}
    >
      {renderContent()}
    </svg>
  );
}
