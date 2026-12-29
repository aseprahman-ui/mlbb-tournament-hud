import React, { useRef, useState, useLayoutEffect } from 'react';
import { Trophy, Swords, ShieldAlert, Info } from 'lucide-react';
import MatchCard from './MatchCard';

function getRoundTitle(r, isLast, bracketType) {
  if (r === 0) return bracketType === 'lower' ? 'LOWER PLAY-IN' : 'PLAY-IN';
  if (isLast && bracketType === 'upper') return 'UPPER FINAL';
  if (isLast && bracketType === 'lower') return 'LOWER FINAL';
  return `BABAK ${r}`;
}

function BracketLegend() {
  const items = [
    { code: 'U1-1', desc: 'Upper Bracket Babak 1, Match ke-1', color: '#34d399' },
    { code: 'U2-1', desc: 'Upper Bracket Babak 2, Match ke-1 (dst.)', color: '#34d399' },
    { code: 'LPI-1', desc: 'Lower Play-In (penyisihan awal Lower Bracket)', color: '#22d3ee' },
    { code: 'L1-1', desc: 'Lower Bracket Babak 1, Match ke-1 (dst.)', color: '#f87171' },
    { code: 'UF', desc: 'Upper Final (Final Upper Bracket)', color: '#fbbf24' },
    { code: 'LF', desc: 'Lower Final (Final Lower Bracket)', color: '#fbbf24' },
    { code: 'GF', desc: 'Grand Final (Juara UF vs Juara LF)', color: '#fbbf24' },
    { code: 'W→', desc: 'Pemenang lanjut ke pertandingan tersebut', color: '#34d399' },
    { code: 'L↓', desc: 'Tim kalah turun ke Lower Bracket', color: '#f87171' },
    { code: 'Kalah U1-1', desc: 'Slot diisi tim yang kalah dari match U1-1', color: '#fca5a5' },
    { code: 'Menang L1-1', desc: 'Slot diisi pemenang dari match L1-1', color: '#94a3b8' },
  ];

  return (
    <div
      style={{
        padding: '14px 16px',
        borderRadius: '12px',
        background: 'rgba(4, 20, 15, 0.78)',
        border: '1px solid #134636',
        fontSize: '12px',
        color: '#cbd5e1',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '7px',
          color: '#34d399',
          fontWeight: 700,
          letterSpacing: '0.05em',
          marginBottom: '10px',
          paddingBottom: '8px',
          borderBottom: '1px solid #134636',
        }}
      >
        <Info size={15} />
        <span>KETERANGAN &amp; ARTI KODE BAGAN</span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '8px 18px',
        }}
      >
        {items.map((item) => (
          <div key={item.code} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                background: `${item.color}1f`,
                color: item.color,
                border: `1px solid ${item.color}55`,
                borderRadius: '5px',
                padding: '2px 7px',
                fontWeight: 700,
                fontSize: '10px',
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}
            >
              {item.code}
            </span>
            <span style={{ color: '#94a3b8', fontSize: '11px' }}>{item.desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function BracketSection({
  title,
  subtitle,
  icon,
  color,
  bracketType,
  matches,
  allMatches,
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
        boxSizing: 'border-box',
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
          padding: '0 28px 12px 2px',
          boxSizing: 'border-box',
        }}
      >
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
            <div
              key={r}
              style={{
                display: 'flex',
                flexDirection: 'column',
                width: '320px',
                minWidth: '320px',
                flexShrink: 0,
                zIndex: 2,
              }}
            >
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
                    allMatches={allMatches}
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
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
        allMatches={matches}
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
          allMatches={matches}
          bestOf={bestOf}
          onWin={onWin}
          onScore={onScore}
          onEditTeam={onEditTeam}
          onUpdateLogo={onUpdateLogo}
          onChangeBestOf={onChangeBestOf}
        />
      )}

      {/* KETERANGAN KODE BAGAN DI PALING BAWAH */}
      <BracketLegend />
    </div>
  );
}