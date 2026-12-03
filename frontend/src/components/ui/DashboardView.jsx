import React, { useState, useEffect, useRef } from 'react';
import {
  Play, Bot, Users, Globe, ChevronRight, Zap, Brain, Trophy,
  Clock, BarChart2, Puzzle, Tv2, BookOpen, GraduationCap,
  Shield, History, Flame, Sparkles
} from 'lucide-react';
import { sounds } from '../../audio/soundSystem';
import { InteractiveHeroBoard } from '../3d/InteractiveHeroBoard';
import { ChessPieceSVG } from '../board2d/ChessPieces';
import { TIME_CONTROLS } from './ChessClock';
import { useAuth } from '../../context/AuthContext';
import { useStats } from '../../context/StatsContext';

// ─── Animated Counter ─────────────────────────────────────────────────────────
function AnimatedCounter({ target, suffix = '', duration = 1600 }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          let start = 0;
          const step = target / (duration / 16);
          const timer = setInterval(() => {
            start = Math.min(start + step, target);
            setCount(Math.floor(start));
            if (start >= target) clearInterval(timer);
          }, 16);
        }
      },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, duration]);

  return (
    <span ref={ref}>
      {count.toLocaleString()}{suffix}
    </span>
  );
}

// ─── Chess.com Bot Personalities ──────────────────────────────────────────────
const BOTS = [
  {
    id: 'easy',
    name: 'Jimmy',
    label: 'Easy',
    subtitle: 'Beginner friendly bot',
    elo: '800',
    emoji: '🌱',
    color: '#81b64c',
    bg: 'rgba(129, 182, 76, 0.14)',
    border: 'rgba(129, 182, 76, 0.45)',
  },
  {
    id: 'hard',
    name: 'Nadia',
    label: 'Intermediate',
    subtitle: 'Sharp club-level tactics',
    elo: '1400',
    emoji: '⚔️',
    color: '#f59e0b',
    bg: 'rgba(245, 158, 11, 0.14)',
    border: 'rgba(245, 158, 11, 0.45)',
  },
  {
    id: 'difficult',
    name: 'Nelson',
    label: 'Master',
    subtitle: 'Ruthless Grandmaster AI',
    elo: '1800',
    emoji: '👑',
    color: '#ff5500',
    bg: 'rgba(255, 85, 0, 0.14)',
    border: 'rgba(255, 85, 0, 0.45)',
  },
];

// ─── Chess.com Style Static Preview Mini Board ────────────────────────────────
const PREVIEW_BOARD = [
  ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
  ['p', 'p', 'p', 'p', null, 'p', 'p', 'p'],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, 'p', null, null, null],
  [null, null, null, null, 'P', null, null, null],
  [null, null, null, null, null, 'N', null, null],
  ['P', 'P', 'P', 'P', null, 'P', 'P', 'P'],
  ['R', 'N', 'B', 'Q', 'K', 'B', null, 'R'],
];

function MiniChessComPreview() {
  return (
    <div
      style={{
        width: '100%',
        maxWidth: '340px',
        aspectRatio: '1 / 1',
        borderRadius: '8px',
        overflow: 'hidden',
        display: 'grid',
        gridTemplateRows: 'repeat(8, 1fr)',
        gridTemplateColumns: 'repeat(8, 1fr)',
        border: '4px solid #312e2b',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.65)',
        flexShrink: 0,
      }}
    >
      {PREVIEW_BOARD.map((rowArr, r) =>
        rowArr.map((cell, c) => {
          const isLight = (r + c) % 2 === 0;
          const isHighlight = (r === 6 && c === 4) || (r === 4 && c === 4);
          let bg = isLight ? '#eeeed2' : '#769656';
          if (isHighlight) bg = isLight ? '#f6f669' : '#baca44';
          const color = cell ? (cell === cell.toUpperCase() ? 'w' : 'b') : null;

          return (
            <div
              key={`${r}-${c}`}
              style={{
                background: bg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '2px',
              }}
            >
              {cell && <ChessPieceSVG type={cell.toLowerCase()} color={color} size="92%" />}
            </div>
          );
        })
      )}
    </div>
  );
}

// ─── Main Dashboard (Chess.com Home Layout) ───────────────────────────────────
export function DashboardView({
  startGameMode,
  openOnlineModal,
  navigateTab,
  timeControl,
  setTimeControl,
  boardTheme,
  bgEnvironment,
  lowSpecMode = false,
}) {
  const { user } = useAuth();
  const { stats } = useStats();

  const [selectedBot, setSelectedBot] = useState('difficult');
  const [heroMode, setHeroMode] = useState('2d'); // '2d' | '3d'

  const activeBotConfig = BOTS.find((b) => b.id === selectedBot) || BOTS[2];
  const activeTimeId = timeControl?.id || 'rapid10';

  const totalGames = stats.wins + stats.losses + stats.draws;
  const winRate = totalGames > 0 ? Math.round((stats.wins / totalGames) * 100) : 0;

  const handleSelectTimeAndPlay = (tcId) => {
    sounds.playClick();
    const found = TIME_CONTROLS.find((t) => t.id === tcId);
    if (found && setTimeControl) setTimeControl(found);
    startGameMode('ai', selectedBot);
  };

  // Chess.com Sidebar / Home Menu Options
  const chessComOptions = [
    {
      id: 'play-online',
      title: 'Play Online',
      subtitle: 'Challenge friends or match in a live room',
      icon: '🌐',
      accent: '#81b64c',
      badge: 'LIVE',
      onClick: () => {
        sounds.playClick();
        openOnlineModal();
      },
    },
    {
      id: 'play-bots',
      title: 'Play Bots',
      subtitle: `Challenge ${activeBotConfig.name} (${activeBotConfig.elo} ELO) & more`,
      icon: '🤖',
      accent: '#f59e0b',
      badge: 'AI',
      onClick: () => {
        sounds.playClick();
        startGameMode('ai', selectedBot);
      },
    },
    {
      id: 'puzzles',
      title: 'Puzzles',
      subtitle: 'Train tactics with 300+ rated chess puzzles',
      icon: '🧩',
      accent: '#e6912c',
      badge: 'DAILY',
      onClick: () => {
        sounds.playClick();
        navigateTab?.('puzzles');
      },
    },
    {
      id: 'coach',
      title: 'Learn with Coach',
      subtitle: 'Interactive drills, forks, pins & endgames',
      icon: '🎓',
      accent: '#3b82f6',
      badge: 'COACH',
      onClick: () => {
        sounds.playClick();
        navigateTab?.('coach');
      },
    },
    {
      id: 'pass-play',
      title: 'Pass & Play',
      subtitle: '2 players on the same board, offline ready',
      icon: '👥',
      accent: '#a855f7',
      badge: '2P',
      onClick: () => {
        sounds.playClick();
        startGameMode('pvp');
      },
    },
    {
      id: 'watch',
      title: 'Watch',
      subtitle: 'Spectate top AI engines battle in real time',
      icon: '📺',
      accent: '#06b6d4',
      badge: 'WATCH',
      onClick: () => {
        sounds.playClick();
        startGameMode('spectate');
      },
    },
    {
      id: 'tutorials',
      title: 'Lessons & Academy',
      subtitle: 'Step-by-step chess rules & opening principles',
      icon: '📘',
      accent: '#22c55e',
      badge: 'LEARN',
      onClick: () => {
        sounds.playClick();
        navigateTab?.('academy');
      },
    },
    {
      id: 'leaderboard',
      title: 'Leaderboard',
      subtitle: 'Global player ELO standings & match history',
      icon: '🏆',
      accent: '#eab308',
      badge: 'RANKS',
      onClick: () => {
        sounds.playClick();
        navigateTab?.('leaderboard');
      },
    },
  ];

  const quickTimeControls = [
    { id: 'bullet1', label: '1 min', tag: 'Bullet', icon: '⚡', color: '#f59e0b' },
    { id: 'blitz3',  label: '3 | 2', tag: 'Blitz',  icon: '🔥', color: '#ff5500' },
    { id: 'blitz5',  label: '5 min', tag: 'Blitz',  icon: '🔥', color: '#ff5500' },
    { id: 'rapid10', label: '10 min', tag: 'Rapid', icon: '⏱️', color: '#81b64c' },
    { id: 'rapid15', label: '15 | 10', tag: 'Rapid', icon: '⏱️', color: '#81b64c' },
    { id: 'classical', label: '30 min', tag: 'Classic', icon: '🏛️', color: '#38bdf8' },
  ];

  return (
    <div style={{ padding: '0.5rem 2.5rem 3rem', maxWidth: '1320px', margin: '0 auto', width: '100%' }}>

      {/* ── Welcome Bar (logged-in users) ─────────────────────────────── */}
      {user && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 18px',
            marginBottom: '1.2rem',
            background: 'rgba(129, 182, 76, 0.1)',
            border: '1px solid rgba(129, 182, 76, 0.28)',
            borderRadius: '10px',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '1.1rem' }}>♟️</span>
            <span style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>
              Welcome back, <strong style={{ color: '#fff' }}>{user.name.split(' ')[0]}</strong>! Ready for your next game?
            </span>
          </div>
          <div style={{ display: 'flex', gap: '18px', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            <span>⭐ Rating: <strong style={{ color: '#ffd700' }}>{stats.elo}</strong></span>
            <span>🏆 Wins: <strong style={{ color: '#81b64c' }}>{stats.wins}</strong></span>
            {stats.streak > 1 && <span>🔥 Streak: <strong style={{ color: '#f59e0b' }}>{stats.streak}</strong></span>}
            <span>🎯 Win Rate: <strong style={{ color: '#fff' }}>{winRate}%</strong></span>
          </div>
        </div>
      )}

      {/* ── Chess.com Classic Hero Banner ─────────────────────────────── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(280px, 380px) 1fr',
          gap: '2.5rem',
          alignItems: 'center',
          padding: '2.2rem 2.5rem',
          borderRadius: '18px',
          background: 'linear-gradient(135deg, rgba(38, 36, 33, 0.92) 0%, rgba(22, 20, 28, 0.95) 100%)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
          marginBottom: '2rem',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Left: Board Preview (Toggle 2D Chess.com or 3D) */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
          {heroMode === '2d' ? (
            <MiniChessComPreview />
          ) : (
            <div style={{ width: '100%', maxWidth: '340px', height: '340px', borderRadius: '10px', overflow: 'hidden', border: '2px solid rgba(255,255,255,0.12)' }}>
              <InteractiveHeroBoard theme={boardTheme} bgEnvironment={bgEnvironment} lowSpecMode={lowSpecMode} />
            </div>
          )}

          <div style={{ display: 'flex', gap: '6px', background: 'rgba(0,0,0,0.35)', padding: '4px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <button
              onClick={() => { sounds.playClick(); setHeroMode('2d'); }}
              style={{
                padding: '4px 12px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.75rem',
                fontWeight: 700,
                background: heroMode === '2d' ? '#81b64c' : 'transparent',
                color: heroMode === '2d' ? '#fff' : 'rgba(255,255,255,0.6)',
              }}
            >
              2D Classic
            </button>
            <button
              onClick={() => { sounds.playClick(); setHeroMode('3d'); }}
              style={{
                padding: '4px 12px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.75rem',
                fontWeight: 700,
                background: heroMode === '3d' ? '#ff5500' : 'transparent',
                color: heroMode === '3d' ? '#fff' : 'rgba(255,255,255,0.6)',
              }}
            >
              3D Preview
            </button>
          </div>
        </div>

        {/* Right: Chess.com Signature Headline + Primary CTAs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          <div>
            <h1
              style={{
                fontSize: 'clamp(2rem, 3.6vw, 3rem)',
                fontWeight: 900,
                lineHeight: 1.12,
                color: '#ffffff',
                marginBottom: '0.7rem',
                letterSpacing: '-0.02em',
              }}
            >
              Play Chess Online
              <br />
              <span style={{ color: '#81b64c' }}>Classic 2D &amp; 3D Arena</span>
            </h1>

            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', fontSize: '0.92rem', color: 'rgba(255,255,255,0.75)', fontWeight: 600 }}>
              <span>
                <strong style={{ color: '#fff' }}><AnimatedCounter target={48300} suffix="+" /></strong> Games Today
              </span>
              <span>•</span>
              <span>
                <strong style={{ color: '#fff' }}><AnimatedCounter target={1247} suffix="+" /></strong> Playing Now
              </span>
            </div>
          </div>

          {/* Primary Chess.com Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '420px' }}>
            <button
              onClick={() => { sounds.playClick(); openOnlineModal(); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                padding: '15px 22px',
                borderRadius: '10px',
                border: 'none',
                borderBottom: '4px solid #5d8c33',
                background: '#81b64c',
                color: '#ffffff',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'transform 0.12s ease, filter 0.12s ease',
                boxShadow: '0 8px 24px rgba(129, 182, 76, 0.35)',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.filter = 'brightness(1.06)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.filter = 'none'; e.currentTarget.style.transform = 'none'; }}
            >
              <span style={{ fontSize: '2rem', lineHeight: 1 }}>♟️</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '1.25rem', fontWeight: 900, lineHeight: 1.2 }}>Play Online</div>
                <div style={{ fontSize: '0.84rem', opacity: 0.9, fontWeight: 500 }}>
                  Play with a friend or challenge players online
                </div>
              </div>
              <ChevronRight size={22} />
            </button>

            <button
              onClick={() => { sounds.playClick(); startGameMode('ai', selectedBot); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                padding: '15px 22px',
                borderRadius: '10px',
                border: '1px solid rgba(255,255,255,0.12)',
                borderBottom: '4px solid #22201e',
                background: '#312e2b',
                color: '#ffffff',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'transform 0.12s ease, background 0.15s ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = '#3c3834'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = '#312e2b'; e.currentTarget.style.transform = 'none'; }}
            >
              <span style={{ fontSize: '2rem', lineHeight: 1 }}>🤖</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '1.25rem', fontWeight: 900, lineHeight: 1.2 }}>Play Bots</div>
                <div style={{ fontSize: '0.84rem', color: 'rgba(255,255,255,0.7)', fontWeight: 500 }}>
                  Play vs customizable AI bots ({activeBotConfig.name} • {activeBotConfig.elo})
                </div>
              </div>
              <ChevronRight size={22} color="rgba(255,255,255,0.6)" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Chess.com Options Grid (Play, Puzzles, Coach, Watch, More) ─── */}
      <div style={{ marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '10px' }}>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px', color: '#fff' }}>
            <span style={{ color: '#81b64c' }}>♟️</span> Explore Chess Options
          </h2>
          <span style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.55)', fontWeight: 600 }}>
            Jump straight into any mode
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: '14px',
          }}
        >
          {chessComOptions.map((opt) => (
            <button
              key={opt.id}
              onClick={opt.onClick}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '16px 18px',
                borderRadius: '12px',
                background: 'rgba(34, 32, 36, 0.85)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                color: '#fff',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.18s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(48, 45, 50, 0.95)';
                e.currentTarget.style.borderColor = opt.accent;
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(34, 32, 36, 0.85)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                e.currentTarget.style.transform = 'none';
              }}
            >
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '10px',
                  background: `${opt.accent}22`,
                  border: `1px solid ${opt.accent}44`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.5rem',
                  flexShrink: 0,
                }}
              >
                {opt.icon}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                  <span style={{ fontSize: '1rem', fontWeight: 800, color: '#fff' }}>{opt.title}</span>
                  <span
                    style={{
                      fontSize: '0.62rem',
                      fontWeight: 800,
                      padding: '1px 6px',
                      borderRadius: '4px',
                      background: `${opt.accent}25`,
                      color: opt.accent,
                      letterSpacing: '0.5px',
                    }}
                  >
                    {opt.badge}
                  </span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.62)', lineHeight: 1.35 }}>
                  {opt.subtitle}
                </div>
              </div>

              <ChevronRight size={18} color="rgba(255,255,255,0.35)" />
            </button>
          ))}
        </div>
      </div>

      {/* ── Chess.com Quick Time Control & Bot Setup Row ───────────────── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '18px',
        }}
      >
        {/* Quick Time Controls (like Chess.com Play menu) */}
        <div
          style={{
            background: 'rgba(34, 32, 36, 0.85)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '14px',
            padding: '1.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', color: '#fff' }}>
              <Clock size={18} color="#81b64c" /> Quick Time Controls
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>Click to play immediately</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
            {quickTimeControls.map((tc) => {
              const isSelected = activeTimeId === tc.id;
              return (
                <button
                  key={tc.id}
                  onClick={() => handleSelectTimeAndPlay(tc.id)}
                  style={{
                    padding: '12px 10px',
                    borderRadius: '10px',
                    background: isSelected ? 'rgba(129, 182, 76, 0.18)' : 'rgba(255, 255, 255, 0.04)',
                    border: isSelected ? '1px solid #81b64c' : '1px solid rgba(255, 255, 255, 0.08)',
                    color: '#fff',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = tc.color; e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = isSelected ? '#81b64c' : 'rgba(255,255,255,0.08)';
                    e.currentTarget.style.background = isSelected ? 'rgba(129, 182, 76, 0.18)' : 'rgba(255,255,255,0.04)';
                  }}
                >
                  <span style={{ fontSize: '1.15rem' }}>{tc.icon}</span>
                  <span style={{ fontWeight: 800, fontSize: '0.95rem' }}>{tc.label}</span>
                  <span style={{ fontSize: '0.72rem', color: tc.color, fontWeight: 700, textTransform: 'uppercase' }}>{tc.tag}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Select Training Bot (like Chess.com Bots panel) */}
        <div
          style={{
            background: 'rgba(34, 32, 36, 0.85)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '14px',
            padding: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', color: '#fff' }}>
              <Bot size={18} color="#f59e0b" /> Choose a Training Bot
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>3 AI Levels</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {BOTS.map((bot) => {
              const isSelected = selectedBot === bot.id;
              return (
                <button
                  key={bot.id}
                  onClick={() => { sounds.playClick(); setSelectedBot(bot.id); }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    background: isSelected ? bot.bg : 'rgba(255, 255, 255, 0.03)',
                    border: `1px solid ${isSelected ? bot.border : 'rgba(255, 255, 255, 0.08)'}`,
                    color: '#fff',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left' }}>
                    <span style={{ fontSize: '1.35rem' }}>{bot.emoji}</span>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.95rem', color: isSelected ? bot.color : '#fff' }}>
                        {bot.name} <span style={{ fontSize: '0.76rem', fontWeight: 600, opacity: 0.75 }}>({bot.label})</span>
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'rgba(255,255,255,0.55)' }}>{bot.subtitle}</div>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: '0.8rem',
                      fontWeight: 800,
                      padding: '3px 8px',
                      borderRadius: '6px',
                      background: 'rgba(0,0,0,0.35)',
                      color: bot.color,
                    }}
                  >
                    {bot.elo}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => { sounds.playClick(); startGameMode('ai', selectedBot); }}
            style={{
              marginTop: 'auto',
              padding: '12px',
              borderRadius: '9px',
              border: 'none',
              borderBottom: '3px solid #5d8c33',
              background: '#81b64c',
              color: '#fff',
              fontWeight: 800,
              fontSize: '0.95rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            <Play size={16} fill="white" /> Challenge {activeBotConfig.name} ({activeBotConfig.elo})
          </button>
        </div>
      </div>

    </div>
  );
}
