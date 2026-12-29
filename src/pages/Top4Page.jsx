import React from 'react';
import { Swords, ShieldAlert } from 'lucide-react';
import MatchCard from '../components/MatchCard';

export default function Top4Page({
  title,
  format,
  matches,
  bestOf,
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
  const prevUpperRound = upperRounds[upperRounds.length - 2];

  const lowerRounds = [...new Set(lowerMatches.map((m) => m.round))].sort((a, b) => a - b);
  const lastLowerRound = lowerRounds[lowerRounds.length - 1];

  const items = [];
  if (format === 'double' && finalMatches.length > 0) {
    const upperFinal = upperMatches.find((m) => m.round === lastUpperRound);
    const lowerFinal = lowerMatches.find((m) => m.round === lastLowerRound);
    if (upperFinal) items.push({ match: upperFinal, tag: 'UPPER BRACKET FINAL', color: '#34d399', icon: <Swords size={18} /> });
    if (lowerFinal) items.push({ match: lowerFinal, tag: 'LOWER BRACKET FINAL', color: '#f87171', icon: <ShieldAlert size={18} /> });
  } else {
    upperMatches
      .filter((m) => m.round === prevUpperRound)
      .forEach((m, i) => items.push({ match: m, tag: `SEMI FINAL ${i + 1}`, color: '#34d399', icon: <Swords size={18} /> }));
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', maxWidth: '1100px', margin: '0 auto', width: '100%', padding: '12px 0' }}>
      <div style={{
        textAlign: 'center', padding: '18px 24px', borderRadius: '16px',
        background: 'linear-gradient(90deg, rgba(52,211,153,0.08), rgba(4,20,15,0.9), rgba(248,113,113,0.08))',
        border: '1px solid rgba(52,211,153,0.4)',
      }}>
        <h2 className="font-display" style={{ margin: 0, fontSize: '36px', color: '#f0fdf4', letterSpacing: '0.06em' }}>
          BABAK <span style={{ color: '#34d399' }}>4 BESAR</span> (SEMI FINAL)
        </h2>
        <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#94a3b8', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          {title} • Pemenang Melaju ke Grand Final
        </p>
      </div>

      {items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b', border: '1px dashed #1b664f', borderRadius: '14px' }}>
          Belum ada pertandingan 4 Besar.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '26px' }}>
          {items.map(({ match, tag, color, icon }) => (
            <div key={match.id} style={{
              background: 'rgba(4, 20, 15, 0.88)', border: `2px solid ${color}88`,
              borderRadius: '18px', padding: '22px', boxShadow: `0 0 30px ${color}1c`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', color, fontSize: '18px', fontWeight: 700, letterSpacing: '0.06em' }}>
                {icon}
                <span className="font-display">{tag}</span>
              </div>
              <MatchCard
                match={match}
                allMatches={matches}
                bestOf={bestOf}
                onWin={onWin}
                onScore={onScore}
                onEditTeam={onEditTeam}
                onUpdateLogo={onUpdateLogo}
                onChangeBestOf={onChangeBestOf}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}