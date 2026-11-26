import React, { useState } from 'react';
import {
  RotateCcw, Flag, RefreshCw, Volume2, VolumeX, Eye,
  Compass, ChevronRight, Layers, Palette, ShieldAlert
} from 'lucide-react';
import { ChessBoard2D, BOARD_THEMES } from './ChessBoard2D';
import { ChessPieceSVG } from './ChessPieces';
import { EvalBar } from '../ui/EvalBar';
import { ChessClock } from '../ui/ChessClock';
import { OpeningBadge } from '../ui/OpeningBadge';
import { sounds } from '../../audio/soundSystem';

export function ChessGameView({
  game,
  selectedSquare,
  legalMoves,
  lastMove,
  kingInCheckPos,
  gameMode,
  aiDifficulty,
  onSquareClick,
  onMakeMove,
  onUndo,
  onNewGame,
  onResign,
  timeControl,
  onTimeOut,
  soundMuted,
  setSoundMuted,
  onToggle3D,
}) {
  const [boardThemeKey, setBoardThemeKey] = useState(
    () => localStorage.getItem('chessx_2d_theme') || 'chess_green'
  );
  const [isFlipped, setIsFlipped] = useState(false);

  const handleSetTheme = (themeKey) => {
    setBoardThemeKey(themeKey);
    localStorage.setItem('chessx_2d_theme', themeKey);
  };

  const activeColor = game.activeColor;
  const materialAdv = typeof game.getMaterialAdvantage === 'function' ? game.getMaterialAdvantage() : 0;

  // Captured pieces grouping
  const capturedWhite = game.capturedPieces?.w || []; // white pieces captured by black
  const capturedBlack = game.capturedPieces?.b || []; // black pieces captured by white

  const isUnlimited = !timeControl || timeControl.id === 'unlimited';

  // Opponent details
  const opponentName = gameMode === 'ai'
    ? `ChessX Bot (${aiDifficulty.toUpperCase()})`
    : 'Opponent (Black)';

  const opponentTitle = gameMode === 'ai' ? 'BOT' : '';

  const opponentRating = gameMode === 'ai'
    ? aiDifficulty === 'difficult' ? '1800' : aiDifficulty === 'hard' ? '1400' : '800'
    : '1500';

  const opponentAvatar = '🤖';

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at 50% 50%, #17141f 0%, #0a0812 100%)',
        padding: '16px 24px',
        overflow: 'hidden',
        boxSizing: 'border-box',
        gap: '20px',
      }}
    >
      {/* ── 1. Left: Chess.com Evaluation Bar ─────────────────────────────── */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          height: 'min(78vh, 78vw, 680px)',
          width: '28px',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <EvalBar evaluation={materialAdv} />
      </div>

      {/* ── 2. Center: Chess.com Board + Player Cards ─────────────────────── */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          flexShrink: 0,
          gap: '8px',
        }}
      >
        {/* Top Player Card (Opponent / Black) */}
        <div
          style={{
            width: '100%',
            maxWidth: 'min(78vh, 78vw, 680px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '6px 12px',
            background: activeColor === 'b' ? 'rgba(40, 20, 50, 0.85)' : 'rgba(20, 16, 30, 0.65)',
            border: activeColor === 'b' ? '1px solid var(--accent-dragonfruit, #ff5500)' : '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '10px',
            transition: 'all 0.25s ease',
            boxShadow: activeColor === 'b' ? '0 0 16px rgba(255, 85, 0, 0.25)' : 'none',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                background: '#2b213a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.2rem',
                border: '1px solid rgba(255,255,255,0.15)',
              }}
            >
              {opponentAvatar}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontWeight: 700, fontSize: '0.92rem', color: '#fff' }}>
                  {opponentName}
                </span>
                {opponentTitle && (
                  <span
                    style={{
                      background: '#d90429',
                      color: '#fff',
                      fontSize: '0.65rem',
                      fontWeight: 900,
                      padding: '1px 5px',
                      borderRadius: '4px',
                      letterSpacing: '0.5px',
                    }}
                  >
                    {opponentTitle}
                  </span>
                )}
                <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>
                  ({opponentRating})
                </span>
              </div>

              {/* Captured white pieces + material diff */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', minHeight: '18px' }}>
                {capturedWhite.map((type, idx) => (
                  <span key={idx} style={{ width: '15px', height: '15px', display: 'inline-block', opacity: 0.85 }}>
                    <ChessPieceSVG type={type} color="w" size="100%" />
                  </span>
                ))}
                {materialAdv < 0 && (
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#e63946', marginLeft: '4px' }}>
                    +{Math.abs(materialAdv)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Clock or Turn indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {activeColor === 'b' && (
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  color: 'var(--accent-dragonfruit, #ff5500)',
                  background: 'rgba(255, 85, 0, 0.15)',
                  padding: '3px 8px',
                  borderRadius: '12px',
                  border: '1px solid rgba(255, 85, 0, 0.3)',
                }}
              >
                Thinking...
              </span>
            )}
            {!isUnlimited && (
              <ChessClock
                activeColor={activeColor}
                isGameOver={false}
                increment={timeControl?.increment || 0}
                initialTime={timeControl?.time || null}
                onTimeOut={onTimeOut}
              />
            )}
          </div>
        </div>

        {/* The 2D Chess.com Board */}
        <ChessBoard2D
          game={game}
          selectedSquare={selectedSquare}
          legalMoves={legalMoves}
          lastMove={lastMove}
          kingInCheckPos={kingInCheckPos}
          themeKey={boardThemeKey}
          isFlipped={isFlipped}
          onSquareClick={onSquareClick}
          onMakeMove={onMakeMove}
        />

        {/* Bottom Player Card (User / White) */}
        <div
          style={{
            width: '100%',
            maxWidth: 'min(78vh, 78vw, 680px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '6px 12px',
            background: activeColor === 'w' ? 'rgba(40, 20, 50, 0.85)' : 'rgba(20, 16, 30, 0.65)',
            border: activeColor === 'w' ? '1px solid var(--accent-dragonfruit, #ff5500)' : '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '10px',
            transition: 'all 0.25s ease',
            boxShadow: activeColor === 'w' ? '0 0 16px rgba(255, 85, 0, 0.25)' : 'none',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #ff5500 0%, #d90429 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.2rem',
                color: '#fff',
                fontWeight: 900,
              }}
            >
              ♔
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontWeight: 700, fontSize: '0.92rem', color: '#fff' }}>
                  You (White)
                </span>
                <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>
                  (1500)
                </span>
              </div>

              {/* Captured black pieces + material diff */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', minHeight: '18px' }}>
                {capturedBlack.map((type, idx) => (
                  <span key={idx} style={{ width: '15px', height: '15px', display: 'inline-block', opacity: 0.85 }}>
                    <ChessPieceSVG type={type} color="b" size="100%" />
                  </span>
                ))}
                {materialAdv > 0 && (
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-dragonfruit, #ff5500)', marginLeft: '4px' }}>
                    +{materialAdv}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Clock or Turn indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {activeColor === 'w' && (
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  color: 'var(--accent-dragonfruit, #ff5500)',
                  background: 'rgba(255, 85, 0, 0.15)',
                  padding: '3px 8px',
                  borderRadius: '12px',
                  border: '1px solid rgba(255, 85, 0, 0.3)',
                }}
              >
                Your Turn
              </span>
            )}
            {!isUnlimited && (
              <ChessClock
                activeColor={activeColor}
                isGameOver={false}
                increment={timeControl?.increment || 0}
                initialTime={timeControl?.time || null}
                onTimeOut={onTimeOut}
              />
            )}
          </div>
        </div>
      </div>

      {/* ── 3. Right: Chess.com Sidebar / Game Center ────────────────────────── */}
      <div
        style={{
          width: '320px',
          height: 'min(78vh, 78vw, 680px)',
          display: 'flex',
          flexDirection: 'column',
          background: 'rgba(20, 16, 30, 0.88)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderRadius: '14px',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
          overflow: 'hidden',
          flexShrink: 0,
        }}
      >
        {/* Header: Mode & Opening */}
        <div
          style={{
            padding: '12px 16px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            background: 'rgba(10, 8, 18, 0.4)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--accent-dragonfruit, #ff5500)', letterSpacing: '0.5px' }}>
              CHESS.COM ARENA
            </span>
            <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>
              {timeControl?.desc ? `${timeControl.desc} • ` : ''}{gameMode === 'ai' ? `Vs Bot` : 'Pass & Play'}
            </span>
          </div>

          <OpeningBadge moveLog={game.moveLog} />
        </div>

        {/* Move History Table (Chess.com Style) */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '10px 14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '36px 1fr 1fr',
              padding: '4px 8px',
              fontSize: '0.75rem',
              fontWeight: 700,
              color: 'rgba(255,255,255,0.4)',
              borderBottom: '1px solid rgba(255,255,255,0.06)',
              marginBottom: '4px',
            }}
          >
            <span>#</span>
            <span>White</span>
            <span>Black</span>
          </div>

          {game.moveLog.length === 0 ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                color: 'rgba(255,255,255,0.3)',
                fontSize: '0.85rem',
                textAlign: 'center',
                gap: '8px',
                padding: '20px',
              }}
            >
              <span>👑 Make your first move</span>
              <span style={{ fontSize: '0.75rem' }}>Drag pieces or click squares to move</span>
            </div>
          ) : (
            Array.from({ length: Math.ceil(game.moveLog.length / 2) }).map((_, idx) => {
              const whiteMove = game.moveLog[idx * 2];
              const blackMove = game.moveLog[idx * 2 + 1];
              const isLatestRow = idx === Math.floor((game.moveLog.length - 1) / 2);

              return (
                <div
                  key={idx}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '36px 1fr 1fr',
                    padding: '6px 8px',
                    borderRadius: '4px',
                    fontSize: '0.85rem',
                    fontFamily: 'var(--font-mono, monospace)',
                    background: isLatestRow ? 'rgba(255, 85, 0, 0.12)' : idx % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent',
                    borderLeft: isLatestRow ? '2px solid var(--accent-dragonfruit, #ff5500)' : '2px solid transparent',
                  }}
                >
                  <span style={{ color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>{idx + 1}.</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: whiteMove ? '#ffffff' : 'transparent',
                      cursor: 'default',
                    }}
                  >
                    {whiteMove?.san || ''}
                  </span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: blackMove ? '#ff758f' : 'transparent',
                      cursor: 'default',
                    }}
                  >
                    {blackMove?.san || ''}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* Board Theme Selector Strip */}
        <div
          style={{
            padding: '8px 14px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(10, 8, 18, 0.4)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: 'rgba(255,255,255,0.6)', fontWeight: 600 }}>
            <Palette size={14} /> Theme:
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            {Object.values(BOARD_THEMES).map((th) => (
              <button
                key={th.id}
                onClick={() => handleSetTheme(th.id)}
                title={th.name}
                style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${th.light} 50%, ${th.dark} 50%)`,
                  border: boardThemeKey === th.id ? '2px solid var(--accent-dragonfruit, #ff5500)' : '1px solid rgba(255,255,255,0.3)',
                  cursor: 'pointer',
                  transform: boardThemeKey === th.id ? 'scale(1.15)' : 'scale(1)',
                  transition: 'transform 0.15s ease',
                  padding: 0,
                }}
              />
            ))}
          </div>
        </div>

        {/* Controls Toolbar (Bottom Action Bar) */}
        <div
          style={{
            padding: '12px 14px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            background: 'rgba(10, 8, 18, 0.6)',
          }}
        >
          {/* Primary Action Buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <button
              onClick={() => {
                sounds.playClick();
                onUndo();
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '8px 12px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#fff',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
            >
              <RotateCcw size={14} /> Undo Move
            </button>

            <button
              onClick={() => {
                sounds.playClick();
                setIsFlipped(f => !f);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '8px 12px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#fff',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
            >
              <Compass size={14} /> Flip Board
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <button
              onClick={() => {
                sounds.playClick();
                onNewGame();
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '8px 12px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#fff',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
            >
              <RefreshCw size={14} /> New Game
            </button>

            <button
              onClick={() => {
                sounds.playClick();
                onResign();
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '8px 12px',
                borderRadius: '8px',
                background: 'rgba(217, 4, 41, 0.2)',
                border: '1px solid rgba(217, 4, 41, 0.4)',
                color: '#ff758f',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(217, 4, 41, 0.35)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(217, 4, 41, 0.2)'; }}
            >
              <Flag size={14} /> Resign
            </button>
          </div>

          {/* 2D / 3D Switch Button & Sound Toggle */}
          <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
            <button
              onClick={() => {
                sounds.playClick();
                onToggle3D();
              }}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '9px 12px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, rgba(255, 85, 0, 0.25) 0%, rgba(255, 0, 127, 0.25) 100%)',
                border: '1px solid var(--accent-dragonfruit, #ff5500)',
                color: '#fff',
                fontSize: '0.84rem',
                fontWeight: 800,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, rgba(255, 85, 0, 0.4) 0%, rgba(255, 0, 127, 0.4) 100%)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, rgba(255, 85, 0, 0.25) 0%, rgba(255, 0, 127, 0.25) 100%)';
              }}
            >
              <Layers size={15} /> Switch to 3D View
            </button>

            <button
              onClick={() => setSoundMuted(!soundMuted)}
              title={soundMuted ? 'Unmute Sound' : 'Mute Sound'}
              style={{
                width: '38px',
                height: '38px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: soundMuted ? '#ff758f' : '#fff',
                cursor: 'pointer',
              }}
            >
              {soundMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
