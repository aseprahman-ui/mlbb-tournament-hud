import React from 'react';
import MatchCard from './MatchCard';
import { calculateStandings } from '../utils/bracketLogic';

export default function StandingsView({
  teams,
  matches,
  bestOf = 3,
  onWin,
  onScore,
  onEditTeam,
  onUpdateLogo,
  onChangeBestOf,
}) {
  const standings = calculateStandings(teams, matches);

  return (
    <div>
      <h2 style={{ marginTop: 0, color: '#34d399', fontSize: '20px' }}>Klasemen Liga</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '24px', fontSize: '13px' }}>
        <thead>
          <tr style={{ background: '#08231b', textAlign: 'left', color: '#34d399', borderBottom: '1px solid #134636' }}>
            <th style={{ padding: '10px' }}>#</th>
            <th style={{ padding: '10px' }}>Tim</th>
            <th style={{ padding: '10px' }}>Main</th>
            <th style={{ padding: '10px' }}>W / L</th>
            <th style={{ padding: '10px' }}>Selisih</th>
            <th style={{ padding: '10px' }}>Poin</th>
          </tr>
        </thead>
        <tbody>
          {standings.map((s, i) => (
            <tr key={s.id} style={{ borderBottom: '1px solid #134636' }}>
              <td style={{ padding: '10px', color: i === 0 ? '#fbbf24' : '#94a3b8', fontWeight: 700 }}>{i + 1}</td>
              <td style={{ padding: '10px', fontWeight: 600 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {s.logo && (
                    <img src={s.logo} alt={s.name} style={{ width: '20px', height: '20px', borderRadius: '4px', objectFit: 'cover' }} />
                  )}
                  <span>{s.name}</span>
                </div>
              </td>
              <td style={{ padding: '10px' }}>{s.played}</td>
              <td style={{ padding: '10px' }}>{s.wins} / {s.losses}</td>
              <td style={{ padding: '10px', color: s.diff >= 0 ? '#34d399' : '#f87171' }}>
                {s.diff > 0 ? `+${s.diff}` : s.diff}
              </td>
              <td style={{ padding: '10px', color: '#fbbf24', fontWeight: 700 }}>{s.points}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 style={{ color: '#34d399', fontSize: '20px' }}>Jadwal Pertandingan</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '12px' }}>
        {matches.map((m) => (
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
}