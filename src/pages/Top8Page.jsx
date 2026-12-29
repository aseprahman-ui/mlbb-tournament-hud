import React from 'react';
import { Swords, ShieldAlert } from 'lucide-react';
import MatchCard from '../components/MatchCard';

export default function Top8Page({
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

  const upperRounds = [...new Set(upperMatches.map((m) => m.round))].sort((a, b) => a - b);
  const prevUpperRound = upperRounds[upperRounds.length - 2];
  const qfUpperRound = upperRounds[upperRounds.length - 3];

  const lowerRounds = [...new Set(lowerMatches.map((m) => m.round))].sort((a, b) => a - b);
  const prevLowerRound = lowerRounds[lowerRounds.length - 2];

  const items = [];
  if (format === 'double') {
    upperMatches
      .filter((m) => m.round === prevUpperRound)
      .forEach((m) => items.push({ match: m, tag: 'UPPER 8 BESAR', color: '#34d399', icon: <Swords size={15} /> }));
    lowerMatches
      .filter((m) => m.round === prevLowerRound)
      .forEach((m) => items.push({ match: m, tag: 'LOWER 8 BESAR', color: '#f87171', icon: <ShieldAlert size={15} /> }));
  } else {
    upperMatches
      .filter((m) => m.round === qfUpperRound)
      .forEach((m, i) => items.push({ match: m, tag: `8 BESAR MATCH ${i + 1}`, color: '#22d3ee', icon: <Swords size={15} /> }));
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1200px', margin: '0 auto', width: '100%', padding: '12px 0' }}>
      <div style={{
        textAlign: 'center', padding: '18px 24px', borderRadius: '16px',
        background: 'linear-gradient(90deg, rgba(34,211,238,0.08), rgba(4,20,15,0.9), rgba(34,211,238,0.08))',
        border: '1px solid rgba(34,211,238,0.4)',
      }}>
        <h2 className="font-display" style={{ margin: 0, fontSize: '34px', color: '#f0fdf4', letterSpacing: '0.06em' }}>
          BABAK <span style={{ color: '#22d3ee' }}>8 BESAR</span>
        </h2>
        <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#94a3b8', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          {title} • Quarter Final Stage
        </p>
      </div>

      {items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b', border: '1px dashed #1b664f', borderRadius: '14px' }}>
          Belum ada pertandingan 8 Besar. Pastikan sudah generate bagan di halaman Kualifikasi.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '22px' }}>
          {items.map(({ match, tag, color, icon }) => (
            <div key={match.id} style={{
              background: 'rgba(4, 20, 15, 0.85)', border: `1.5px solid ${color}66`,
              borderRadius: '16px', padding: '18px', boxShadow: `0 0 24px ${color}14`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color, fontSize: '14px', fontWeight: 700, letterSpacing: '0.06em' }}>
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