import React, { useRef, useState, useLayoutEffect } from 'react';
import { Trophy, Swords, ShieldAlert, Crown } from 'lucide-react';
import MatchCard from './MatchCard';

function getRoundTitle(r, isLast, bracketType) {
  if (r === 0) return bracketType === 'lower' ? 'LOWER PLAY-IN' : 'PLAY-IN';
  if (isLast && bracketType === 'upper') return 'UPPER FINAL';
  if (isLast && bracketType === 'lower') return 'LOWER FINAL';
  if (bracketType === 'final') return 'GRAND FINAL';
  return `BABAK ${r}`;
}

function BracketSection({
  title,
  subtitle,
  icon,
  color,
  bracketType,
  matches,
  bestOf,
  onWin,
  onScore,
  onEditTeam,
  onUpdateLogo,
  onChangeBestOf,
}) {
  const containerRef = useRef(null);
  const [lines, setLines] = useState([]);

  const rounds = [...new Set(matches.map((m) => m.round))].sort((a, b) => a - b);

  useLayoutEffect(() => {
    const updateLines = () => {
      const container = containerRef.current;
      if (!container) return;

      const cRect = container.getBoundingClientRect();
      const newLines = [];

      matches.forEach((m) => {
        if (!m.nextMatchId) return;
        const fromEl = container.querySelector(`[data-match-id="${m.id}"]`);
        const toEl = container.querySelector(`[data-match-id="${m.nextMatchId}"]`);
        if (!fromEl || !toEl) return;

        const fRect = fromEl.getBoundingClientRect();
        const tRect = toEl.getBoundingClientRect();

        const x1 = fRect.right - cRect.left + container.scrollLeft;
        const y1 = fRect.top + fRect.height / 2 - cRect.top + container.scrollTop;
        const x2 = tRect.left - cRect.left + container.scrollLeft;
        const y2 = tRect.top + tRect.height / 2 - cRect.top + container.scrollTop;
        const midX = x1 + (x2 - x1) / 2;

        newLines.push({
          id: `${m.id}->${m.nextMatchId}`,
          d: `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`,
          isWon: Boolean(m.winner),
        });
      });

      setLines(newLines);
    };

    updateLines();
    window.addEventListener('resize', updateLines);
    const timer = setTimeout(updateLines, 60);
    return () => {
      window.removeEventListener('resize', updateLines);
      clearTimeout(timer);
    };
  }, [matches, bestOf]);

  if (rounds.length === 0) return null;

  return (
    <section
      style={{
        background: 'rgba(4, 20, 15, 0.6)',
        border: `1px solid ${color}55`,
        borderRadius: '14px',
        padding: '18px 20px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '16px',
          paddingBottom: '10px',
          borderBottom: `2px solid ${color}`,
        }}
      >
        <div
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: `${color}22`,
            border: `1px solid ${color}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color,
          }}
        >
          {icon}
        </div>
        <div>
          <h2 className="font-display" style={{ margin: 0, fontSize: '20px', color, lineHeight: 1.1 }}>
            {title}
          </h2>
          {subtitle && (
            <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8' }}>{subtitle}</p>
          )}
        </div>
      </div>

      {/* AREA BAGAN + GARIS SVG */}
      <div
        ref={containerRef}
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'stretch',
          gap: '48px',
          overflowX: 'auto',
          paddingBottom: '8px',
        }}
      >
        {/* LAYER SVG GARIS PENGHUBUNG (ANTI PATAH) */}
        <svg
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            overflow: 'visible',
            zIndex: 1,
          }}
        >
          {lines.map((line) => (
            <path
              key={line.id}
              d={line.d}
              fill="none"
              stroke={line.isWon ? color : `${color}66`}
              strokeWidth={line.isWon ? '2.5' : '2'}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </svg>

        {rounds.map((r, rIdx) => {
          const roundMatches = matches.filter((m) => m.round === r);
          const isLastRound = rIdx === rounds.length - 1;

          return (
            <div key={r} style={{ display: 'flex', flexDirection: 'column', minWidth: '280px', zIndex: 2 }}>
              <h3
                style={{
                  margin: '0 0 14px 0',
                  textAlign: 'center',
                  color: r === 0 ? '#22d3ee' : isLastRound ? '#fbbf24' : color,
                  fontSize: '14px',
                  paddingBottom: '6px',
                  borderBottom: `1px solid ${r === 0 ? '#22d3ee' : isLastRound ? '#fbbf24' : '#134636'}`,
                }}
              >
                {getRoundTitle(r, isLastRound, bracketType)}
              </h3>

              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-around',
                  gap: '16px',
                }}
              >
                {roundMatches.map((m) => (
                  <MatchCard
                    key={m.id}
                    match={m}
                    bestOf={bestOf}
                    onWin={onWin}
                    onScore={onScore}
                    onEditTeam={onEditTeam}
                    onUpdateLogo={onUpdateLogo}
                    onChangeBestOf={onChangeBestOf}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function BracketView({
  matches,
  bestOf = 3,
  onWin,
  onScore,
  onEditTeam,
  onUpdateLogo,
  onChangeBestOf,
}) {
  const upperMatches = matches.filter((m) => !m.bracket || m.bracket === 'upper');
  const lowerMatches = matches.filter((m) => m.bracket === 'lower');
  const finalMatches = matches.filter((m) => m.bracket === 'final');

  const upperRounds = [...new Set(upperMatches.map((m) => m.round))].sort((a, b) => a - b);
  const lastUpperRound = upperRounds[upperRounds.length - 1];
  const championMatch = finalMatches[0] || upperMatches.find((m) => m.round === lastUpperRound);
  const champion = championMatch?.winner;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {champion && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            padding: '14px 20px',
            borderRadius: '12px',
            background:
              'linear-gradient(90deg, rgba(251,191,36,0.12), rgba(52,211,153,0.16), rgba(251,191,36,0.12))',
            border: '1px solid #fbbf24',
          }}
        >
          <Trophy size={26} color="#fbbf24" />
          {champion.logo && (
            <img
              src={champion.logo}
              alt={champion.name}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '6px',
                objectFit: 'cover',
                border: '1px solid #fbbf24',
              }}
            />
          )}
          <span className="font-display" style={{ fontSize: '22px', color: '#f0fdf4' }}>
            CHAMPION: <span style={{ color: '#fbbf24' }}>{champion.name}</span>
          </span>
        </div>
      )}

      <BracketSection
        title="UPPER BRACKET"
        subtitle="W→ lanjut ke kanan • L↓ otomatis turun ke Lower Bracket"
        icon={<Swords size={18} />}
        color="#34d399"
        bracketType="upper"
        matches={upperMatches}
        bestOf={bestOf}
        onWin={onWin}
        onScore={onScore}
        onEditTeam={onEditTeam}
        onUpdateLogo={onUpdateLogo}
        onChangeBestOf={onChangeBestOf}
      />

      {lowerMatches.length > 0 && (
        <BracketSection
          title="LOWER BRACKET"
          subtitle="Menang lanjut ke kanan • Kalah langsung gugur"
          icon={<ShieldAlert size={18} />}
          color="#f87171"
          bracketType="lower"
          matches={lowerMatches}
          bestOf={bestOf}
          onWin={onWin}
          onScore={onScore}
          onEditTeam={onEditTeam}
          onUpdateLogo={onUpdateLogo}
          onChangeBestOf={onChangeBestOf}
        />
      )}

      {finalMatches.length > 0 && (
        <BracketSection
          title="GRAND FINAL"
          subtitle="Juara Final Upper Bracket (UF) vs Juara Final Lower Bracket (LF)"
          icon={<Crown size={18} />}
          color="#fbbf24"
          bracketType="final"
          matches={finalMatches}
          bestOf={bestOf}
          onWin={onWin}
          onScore={onScore}
          onEditTeam={onEditTeam}
          onUpdateLogo={onUpdateLogo}
          onChangeBestOf={onChangeBestOf}
        />
      )}
    </div>
  );
}