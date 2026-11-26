import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  GraduationCap, Sparkles, Brain, Lightbulb, CheckCircle2,
  AlertCircle, ArrowRight, RotateCcw, HelpCircle, Trophy, Play,
  BookOpen, ShieldCheck, Zap, ChevronRight, Target
} from 'lucide-react';
import { ChessBoard2D } from '../board2d/ChessBoard2D';
import { ChessGame } from '../../engine/chessEngine';
import { getBestMove } from '../../engine/aiEngine';
import { sounds } from '../../audio/soundSystem';

// ── Curated Interactive Lessons Curriculum ─────────────────────────────────────
const LESSON_CATEGORIES = [
  {
    id: 'fundamentals',
    title: 'Golden Principles',
    icon: '🛡️',
    description: 'Master the 3 pillars of chess: center control, piece development, and king safety.',
    lessons: [
      {
        id: 'fund_center',
        title: 'Claim the Center (e4 & d4)',
        category: 'fundamentals',
        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        coachGreeting: "Hello! I'm your Chess Coach. In the opening, whoever controls the central squares (e4, d4, e5, d5) controls the game. Let's start with White's classic power move: advance your King's Pawn 2 squares to e4!",
        targetMoves: [{ from: 'e2', to: 'e4' }],
        hintText: "Click on your e2 pawn (in front of the King) and push it 2 squares forward to e4.",
        explanation: "Pawn to e4 claims central space and immediately frees diagonal lines for your Queen and Light-squared Bishop to develop!",
        followUpOpponentMove: { from: 'e7', to: 'e5', san: 'e5' },
        nextObjective: "Black mirrored your move with e5. Now develop your Knight to f3 to attack Black's e5 pawn and control the center!",
        followUpTarget: [{ from: 'g1', to: 'f3' }],
      },
      {
        id: 'fund_develop',
        title: 'Knight Before Bishop',
        category: 'fundamentals',
        fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
        coachGreeting: "Both sides have active pawns and knights. Now it's time to develop your Kingside Bishop to c4, putting direct pressure on Black's vulnerable f7 square (the weakest point in Black's camp)!",
        targetMoves: [{ from: 'f1', to: 'c4' }],
        hintText: "Move your Bishop on f1 to the active diagonal square c4.",
        explanation: "The Italian Game (Bc4) activates the bishop outside the pawn chain and eyes f7, paving the way for White to castle safely next turn!",
      },
      {
        id: 'fund_castle',
        title: 'King Safety: Kingside Castling',
        category: 'fundamentals',
        fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
        coachGreeting: "Notice that both your Knight and Bishop have cleared the back rank between King and Rook. This is your cue: Castle Kingside (O-O) to tuck your King into safety and activate your Rook!",
        targetMoves: [{ from: 'e1', to: 'g1' }],
        hintText: "Click your King on e1 and move it two squares to g1 to execute Kingside Castling (O-O).",
        explanation: "Castling accomplishes two huge goals at once: it shelters your King behind three protective pawns and brings your Rook toward the center for battle!",
      },
    ],
  },
  {
    id: 'tactics',
    title: 'Tactical Weapons',
    icon: '⚔️',
    description: 'Learn game-winning tactics: Knight Forks, Pins, Skewers, and Discovered Attacks.',
    lessons: [
      {
        id: 'tac_fork',
        title: 'The Devastating Knight Fork',
        category: 'tactics',
        fen: 'r1bqk2r/pppp1ppp/8/4n3/2B1N3/8/PPPP1PPP/R1BQK2R w KQkq - 0 7',
        coachGreeting: "A 'Fork' occurs when one piece attacks two or more enemy pieces simultaneously. Knights are legendary forkers because of their unique jumping movement. Find the square where your White Knight attacks Black's King and Rook simultaneously!",
        targetMoves: [{ from: 'e4', to: 'c5' }, { from: 'e4', to: 'd6' }],
        hintText: "Look at Black's King on e8 and Queen on d8. Can your Knight jump into the center with check?",
        explanation: "Double attack! When you fork the King and Queen (the Royal Fork), Black must spend their turn saving the King, allowing you to capture the Queen on the next move!",
      },
      {
        id: 'tac_pin',
        title: 'The Absolute Pin',
        category: 'tactics',
        fen: 'r1b1k2r/ppppqppp/2n2n2/4p3/1b2P3/2NP1N2/PPP1BPPP/R1BQK2R w KQkq - 1 6',
        coachGreeting: "A 'Pin' paralyzes an enemy piece because moving it would expose a more valuable piece behind it. Black's Bishop on b4 is pinning our Knight on c3 to our King on e1! But look at Black's Knight on f6: Can you pin Black's Knight to their Queen with your Dark Bishop?",
        targetMoves: [{ from: 'c1', to: 'g5' }],
        hintText: "Move your Dark-squared Bishop on c1 to g5. Notice how Black's Knight on f6 is trapped in front of their Queen!",
        explanation: "Bg5 pins Black's knight to the Queen. Because moving the knight would lose the Queen, Black is under immense positional pressure!",
      },
      {
        id: 'tac_skewer',
        title: 'The Linear Skewer',
        category: 'tactics',
        fen: '8/8/8/3k4/8/8/3R4/3K1r2 w - - 0 1',
        coachGreeting: "A 'Skewer' is like a reverse pin: a high-value piece is attacked in front, forced to run away, abandoning the piece behind it. In this position, Black's King is on d5, with Black's unprotected piece nearby. Deliver a check on the open file!",
        targetMoves: [{ from: 'd2', to: 'd4' }, { from: 'd2', to: 'e2' }],
        hintText: "Find the open file or rank to check the King and force it to step aside.",
        explanation: "The King is forced to step off the file, allowing the Rook to sweep through and capture the target behind it!",
      },
      {
        id: 'tac_discovered',
        title: 'Discovered Attack Checkmate',
        category: 'tactics',
        fen: 'r1b2rk1/ppp2ppp/2n5/3qp3/3P4/2PB1N2/P1P2PPP/R2QK2R w KQ - 0 10',
        coachGreeting: "A 'Discovered Attack' happens when moving one piece unleashes an ambush from another friendly piece behind it. Look at your Bishop on d3 aiming toward Black's King on g8 (via h7). What aggressive sacrifice breaks Black's defense?",
        targetMoves: [{ from: 'd3', to: 'h7' }],
        hintText: "Check out Bxh7+ (The Greek Gift Sacrifice!). Sacrificing the Bishop strips Black's King of protective pawns.",
        explanation: "Bxh7+! The Greek Gift sacrifice shatters Black's castle wall. White's Queen and Knight can quickly swarm in for a devastating checkmate!",
      },
    ],
  },
  {
    id: 'traps',
    title: 'Opening Traps & Defense',
    icon: '⚡',
    description: 'Learn how to punish premature Queen attacks and defend Scholar’s Mate like a master.',
    lessons: [
      {
        id: 'trap_scholars',
        title: "Defend Scholar's Mate",
        category: 'traps',
        fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 3 3',
        coachGreeting: "Beware of early Queen raids! White is threatening instant Checkmate with Qxf7#. Many beginners panic and play blunder moves. What is Black's best, most natural developing move that blocks the Queen's attack on f7?",
        targetMoves: [{ from: 'g8', to: 'f6' }],
        hintText: "Move your Knight on g8 to f6. This blocks the Queen's eyesight on f7 while developing a piece with tempo!",
        explanation: "Nf6 completely neutralizes Scholar's Mate! White's Queen is blocked, and Black now has superior piece development.",
      },
    ],
  },
  {
    id: 'endgames',
    title: 'Endgame Mastery',
    icon: '👑',
    description: 'Never lose a won position: King + Queen mate, Rook ladder, and Pawn promotion.',
    lessons: [
      {
        id: 'end_box',
        title: 'King & Queen Box Technique',
        category: 'endgames',
        fen: '8/8/8/4k3/8/8/1Q6/4K3 w - - 0 1',
        coachGreeting: "To checkmate with a lone Queen, use the 'Box Technique': place the Queen a Knight's jump away from the enemy King to cut off its escape squares and shrink its box!",
        targetMoves: [{ from: 'b2', to: 'e2' }, { from: 'b2', to: 'd4' }],
        hintText: "Move your Queen to a square a knight's jump away from Black's King (like d4 or e2) to shrink its available territory.",
        explanation: "By keeping the Queen at knight's distance, you restrict the King's steps until it is pushed against the board edge for checkmate!",
      },
      {
        id: 'end_ladder',
        title: 'The Two-Rook Ladder Mate',
        category: 'endgames',
        fen: '8/8/8/3k4/8/8/R7/1R1K4 w - - 0 1',
        coachGreeting: "The Ladder Mate is the easiest checkmate in chess: one Rook cuts off the escape rank, and the second Rook checks the King, forcing it backward step by step until the 8th rank!",
        targetMoves: [{ from: 'a2', to: 'a4' }, { from: 'b1', to: 'b4' }],
        hintText: "Use one of your Rooks on the 4th rank to take away squares from Black's King.",
        explanation: "Alternating Rooks slice rank by rank like steps of a ladder, driving the enemy King to the border for an inescapable checkmate!",
      },
    ],
  },
];

export function CoachView({ onStartGame }) {
  const [activeCategory, setActiveCategory] = useState('fundamentals');
  const [selectedLesson, setSelectedLesson] = useState(LESSON_CATEGORIES[0].lessons[0]);

  // Chess board state
  const [game, setGame] = useState(() => new ChessGame(LESSON_CATEGORIES[0].lessons[0].fen));
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [legalMoves, setLegalMoves] = useState([]);
  const [lastMove, setLastMove] = useState(null);
  const [kingInCheckPos, setKingInCheckPos] = useState(null);

  // Coach Dialogue & Feedback
  const [dialogue, setDialogue] = useState({
    title: "Coach's Briefing",
    message: LESSON_CATEGORIES[0].lessons[0].coachGreeting,
    status: 'neutral', // 'neutral' | 'hint' | 'success' | 'mistake'
  });

  const [hintActive, setHintActive] = useState(false);
  const [completedLessons, setCompletedLessons] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('chessx_coach_completed') || '[]');
    } catch {
      return [];
    }
  });

  // Load a lesson
  const loadLesson = useCallback((lesson) => {
    setSelectedLesson(lesson);
    const newG = new ChessGame(lesson.fen);
    setGame(newG);
    setSelectedSquare(null);
    setLegalMoves([]);
    setLastMove(null);
    setKingInCheckPos(null);
    setHintActive(false);
    setDialogue({
      title: "Coach's Briefing",
      message: lesson.coachGreeting,
      status: 'neutral',
    });
  }, []);

  // Square notation helper (e.g. 7, 4 -> 'e1')
  const toAlg = (r, c) => {
    const f = String.fromCharCode('a'.charCodeAt(0) + c);
    const rk = 8 - r;
    return `${f}${rk}`;
  };

  const fromAlg = (sq) => {
    const c = sq.charCodeAt(0) - 'a'.charCodeAt(0);
    const r = 8 - parseInt(sq[1], 10);
    return { row: r, col: c };
  };

  // Handle student move
  const handleMakeMove = useCallback((move) => {
    const fromStr = toAlg(move.from.row, move.from.col);
    const toStr = toAlg(move.to.row, move.to.col);

    // Verify if move matches lesson target
    const isTarget = selectedLesson.targetMoves.some(
      tm => tm.from === fromStr && tm.to === toStr
    );

    if (isTarget) {
      // Execute correct move
      const res = game.makeMove(move);
      if (res) {
        res.captured ? sounds.playCapture() : sounds.playMove();
        setLastMove({ from: move.from, to: move.to });
        setSelectedSquare(null);
        setLegalMoves([]);

        // Mark as completed
        if (!completedLessons.includes(selectedLesson.id)) {
          const nextComp = [...completedLessons, selectedLesson.id];
          setCompletedLessons(nextComp);
          localStorage.setItem('chessx_coach_completed', JSON.stringify(nextComp));
        }

        // Positive encouragement
        setDialogue({
          title: "🌟 Excellent Move! Coach is Proud!",
          message: selectedLesson.explanation,
          status: 'success',
        });

        // Trigger celebratory sound
        sounds.playClick();
      }
    } else {
      // Mistake: gentle correction
      sounds.playClick();
      setDialogue({
        title: "⚠️ Not Quite! Let's Think...",
        message: `Moving from ${fromStr} to ${toStr} doesn't address the main goal of this lesson. ${selectedLesson.hintText}`,
        status: 'mistake',
      });
      setSelectedSquare(null);
      setLegalMoves([]);
    }
  }, [game, selectedLesson, completedLessons]);

  const handleSquareClick = useCallback((row, col) => {
    if (selectedSquare) {
      const target = legalMoves.find(m => m.to.row === row && m.to.col === col);
      if (target) {
        handleMakeMove(target);
        return;
      }
    }

    const p = game.getPiece(row, col);
    if (p && p.color === game.activeColor) {
      sounds.playClick();
      setSelectedSquare({ row, col });
      setLegalMoves(game.getLegalMoves(row, col));
    } else {
      setSelectedSquare(null);
      setLegalMoves([]);
    }
  }, [game, selectedSquare, legalMoves, handleMakeMove]);

  // Request Coach Hint
  const handleAskHint = () => {
    sounds.playClick();
    setHintActive(true);
    setDialogue({
      title: "💡 Coach's Clue",
      message: selectedLesson.hintText,
      status: 'hint',
    });
  };

  // Show Best Move Solution
  const handleShowSolution = () => {
    sounds.playClick();
    const primary = selectedLesson.targetMoves[0];
    const fromCoord = fromAlg(primary.from);
    const toCoord = fromAlg(primary.to);

    setLastMove({ from: fromCoord, to: toCoord });
    setDialogue({
      title: "🎯 Best Move Revealed",
      message: `The master move is ${primary.from.toUpperCase()} to ${primary.to.toUpperCase()}. ${selectedLesson.explanation}`,
      status: 'info',
    });
  };

  // Reset current lesson
  const handleResetLesson = () => {
    sounds.playClick();
    loadLesson(selectedLesson);
  };

  // Find next lesson
  const handleNextLesson = () => {
    sounds.playClick();
    const all = LESSON_CATEGORIES.flatMap(c => c.lessons);
    const currIdx = all.findIndex(l => l.id === selectedLesson.id);
    if (currIdx >= 0 && currIdx < all.length - 1) {
      loadLesson(all[currIdx + 1]);
    }
  };

  const currentCategoryObj = useMemo(
    () => LESSON_CATEGORIES.find(c => c.id === activeCategory) || LESSON_CATEGORIES[0],
    [activeCategory]
  );

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'radial-gradient(ellipse at 50% 20%, #171424 0%, #0a0812 100%)',
        overflowY: 'auto',
        padding: '20px 32px',
        boxSizing: 'border-box',
        gap: '20px',
      }}
    >
      {/* ── Page Header: Coach Banner ─────────────────────────────────────── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          borderBottom: '1px solid rgba(255, 85, 0, 0.2)',
          paddingBottom: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #ff5500 0%, #d90429 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.8rem',
              boxShadow: '0 8px 24px rgba(255, 85, 0, 0.4)',
            }}
          >
            🎓
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h1 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.5px' }}>
                AI Chess Coach
              </h1>
              <span
                style={{
                  background: 'rgba(255, 85, 0, 0.2)',
                  border: '1px solid var(--accent-dragonfruit, #ff5500)',
                  color: 'var(--accent-dragonfruit, #ff5500)',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: '20px',
                  textTransform: 'uppercase',
                }}
              >
                Interactive Classroom
              </span>
            </div>
            <p style={{ color: 'rgba(255, 255, 255, 0.65)', fontSize: '0.88rem', marginTop: '2px' }}>
              Learn chess principles, tactics, and master plans with guided real-time feedback.
            </p>
          </div>
        </div>

        {/* Progress & Quick Play Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              borderRadius: '30px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <Trophy size={16} color="#ffd700" />
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff' }}>
              {completedLessons.length} / {LESSON_CATEGORIES.flatMap(c => c.lessons).length} Lessons Mastered
            </span>
          </div>

          <button
            onClick={() => onStartGame && onStartGame('ai', 'easy')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 18px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #ff5500 0%, #d90429 100%)',
              border: 'none',
              color: '#fff',
              fontSize: '0.88rem',
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(255, 85, 0, 0.35)',
            }}
          >
            <Play size={15} /> Play Practice Match
          </button>
        </div>
      </div>

      {/* ── Category Tabs ─────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '4px' }}>
        {LESSON_CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => {
                sounds.playClick();
                setActiveCategory(cat.id);
                loadLesson(cat.lessons[0]);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: '12px',
                background: isActive ? 'rgba(255, 85, 0, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                border: isActive ? '1px solid var(--accent-dragonfruit, #ff5500)' : '1px solid rgba(255, 255, 255, 0.08)',
                color: isActive ? '#fff' : 'rgba(255, 255, 255, 0.7)',
                fontSize: '0.88rem',
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s ease',
              }}
            >
              <span>{cat.icon}</span>
              <span>{cat.title}</span>
            </button>
          );
        })}
      </div>

      {/* ── Main Coaching Arena: Board & Coach Speech ─────────────────────── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(320px, 580px) 1fr',
          gap: '24px',
          alignItems: 'start',
          flex: 1,
        }}
      >
        {/* Left: The Real 2D Chess Board */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            background: 'rgba(20, 16, 30, 0.75)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '16px',
            padding: '18px',
            boxShadow: '0 12px 32px rgba(0,0,0,0.4)',
          }}
        >
          <div style={{ width: '100%', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '0.78rem', color: 'var(--accent-dragonfruit, #ff5500)', fontWeight: 800, textTransform: 'uppercase' }}>
                Active Drill
              </span>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#fff', marginTop: '2px' }}>
                {selectedLesson.title}
              </h3>
            </div>
            <button
              onClick={handleResetLesson}
              title="Reset Board"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#fff',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <RotateCcw size={13} /> Reset
            </button>
          </div>

          {/* Chess.com 2D Board */}
          <div style={{ width: '100%', maxWidth: '520px', aspectRatio: '1/1' }}>
            <ChessBoard2D
              game={game}
              selectedSquare={selectedSquare}
              legalMoves={legalMoves}
              lastMove={lastMove}
              kingInCheckPos={kingInCheckPos}
              themeKey="chess_green"
              onSquareClick={handleSquareClick}
              onMakeMove={handleMakeMove}
            />
          </div>

          {/* Quick Coach Action Toolbar under board */}
          <div style={{ width: '100%', display: 'flex', gap: '10px', marginTop: '16px' }}>
            <button
              onClick={handleAskHint}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '10px',
                borderRadius: '10px',
                background: 'rgba(255, 193, 7, 0.15)',
                border: '1px solid rgba(255, 193, 7, 0.4)',
                color: '#ffc107',
                fontSize: '0.84rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <Lightbulb size={16} /> Ask Coach for Hint
            </button>

            <button
              onClick={handleShowSolution}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '10px',
                borderRadius: '10px',
                background: 'rgba(0, 240, 255, 0.12)',
                border: '1px solid rgba(0, 240, 255, 0.35)',
                color: '#00f0ff',
                fontSize: '0.84rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <Target size={16} /> Show Best Move
            </button>
          </div>
        </div>

        {/* Right: Coach Speech Bubble, Curriculum List, & Insights */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Coach Dialogue Card */}
          <div
            style={{
              background: dialogue.status === 'success'
                ? 'rgba(34, 197, 94, 0.15)'
                : dialogue.status === 'mistake'
                ? 'rgba(239, 68, 68, 0.15)'
                : dialogue.status === 'hint'
                ? 'rgba(255, 193, 7, 0.15)'
                : 'rgba(20, 16, 30, 0.85)',
              border: dialogue.status === 'success'
                ? '1px solid #22c55e'
                : dialogue.status === 'mistake'
                ? '1px solid #ef4444'
                : dialogue.status === 'hint'
                ? '1px solid #ffc107'
                : '1px solid rgba(255, 85, 0, 0.35)',
              borderRadius: '16px',
              padding: '20px',
              position: 'relative',
              boxShadow: '0 8px 30px rgba(0,0,0,0.4)',
              transition: 'all 0.3s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '10px',
                  background: '#2b213a',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.4rem',
                  border: '1px solid rgba(255,255,255,0.15)',
                }}
              >
                🧙‍♂️
              </div>
              <div>
                <span style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.5)', fontWeight: 700, textTransform: 'uppercase' }}>
                  Grandmaster Coach
                </span>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#fff' }}>
                  {dialogue.title}
                </h4>
              </div>
            </div>

            <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.94rem', lineHeight: 1.55 }}>
              {dialogue.message}
            </p>

            {dialogue.status === 'success' && (
              <div style={{ marginTop: '14px', display: 'flex', gap: '10px' }}>
                <button
                  onClick={handleNextLesson}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    background: '#22c55e',
                    border: 'none',
                    color: '#000',
                    fontWeight: 800,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  Next Lesson <ArrowRight size={14} />
                </button>
              </div>
            )}
          </div>

          {/* Module Lesson Selector */}
          <div
            style={{
              background: 'rgba(20, 16, 30, 0.7)',
              borderRadius: '16px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {currentCategoryObj.title} Curriculum
              </span>
              <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>
                Select a drill to practice
              </span>
            </div>

            {currentCategoryObj.lessons.map((lesson, idx) => {
              const isCurrent = lesson.id === selectedLesson.id;
              const isDone = completedLessons.includes(lesson.id);

              return (
                <div
                  key={lesson.id}
                  onClick={() => {
                    sounds.playClick();
                    loadLesson(lesson);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    background: isCurrent ? 'rgba(255, 85, 0, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                    border: isCurrent ? '1px solid var(--accent-dragonfruit, #ff5500)' : '1px solid rgba(255, 255, 255, 0.05)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div
                      style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '50%',
                        background: isDone ? 'rgba(34, 197, 94, 0.2)' : 'rgba(255, 255, 255, 0.08)',
                        border: isDone ? '1px solid #22c55e' : '1px solid rgba(255, 255, 255, 0.15)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.75rem',
                        fontWeight: 800,
                        color: isDone ? '#22c55e' : '#fff',
                      }}
                    >
                      {isDone ? '✓' : idx + 1}
                    </div>
                    <span style={{ fontSize: '0.88rem', fontWeight: 700, color: isCurrent ? '#fff' : 'rgba(255, 255, 255, 0.8)' }}>
                      {lesson.title}
                    </span>
                  </div>

                  <ChevronRight size={16} color={isCurrent ? 'var(--accent-dragonfruit, #ff5500)' : 'rgba(255,255,255,0.3)'} />
                </div>
              );
            })}
          </div>

          {/* Coach Advice Card: Key Takeaway */}
          <div
            style={{
              padding: '14px 18px',
              borderRadius: '12px',
              background: 'rgba(255, 85, 0, 0.08)',
              border: '1px solid rgba(255, 85, 0, 0.2)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
            }}
          >
            <Sparkles size={20} color="var(--accent-dragonfruit, #ff5500)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.84rem', color: '#fff' }}>
                Coach Gary's Golden Rule:
              </div>
              <div style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.7)', marginTop: '2px', lineHeight: 1.45 }}>
                "Before making any move, ask yourself two questions: What is my opponent threatening? And what does my move leave undefended?"
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
