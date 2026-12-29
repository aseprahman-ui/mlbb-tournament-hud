import React from 'react';
import { Trophy, Crown, Award } from 'lucide-react';
import MatchCard from '../components/MatchCard';

export default function GrandFinalPage({
  title,
  tournamentLogo,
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
  const finalMatches = matches.filter((m) => m.bracket === 'final');
  const upperRounds = [...new Set(upperMatches.map((m) => m.round))].sort((a, b) => a - b);
  const lastUpperRound = upperRounds[upperRounds.length - 1];

  const grandFinalMatch =
    format === 'double' && finalMatches.length > 0
      ? finalMatches[0]
      : upperMatches.find((m) => m.round === lastUpperRound);

  const champion = grandFinalMatch?.winner || null;
  const runnerUp =
    champion && grandFinalMatch
      ? grandFinalMatch.team1?.id === champion.id
        ? grandFinalMatch.team2
        : grandFinalMatch.team1
      : null;

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      gap: '28px', maxWidth: '820px', margin: '0 auto', width: '100%', padding: '16px 0',
    }}>
      <div style={{
        width: '100%', textAlign: 'center', padding: '18px 24px', borderRadius: '16px',
        background: 'linear-gradient(90deg, rgba(251,191,36,0.08), rgba(4,20,15,0.92), rgba(251,191,36,0.08))',
        border: '1px solid rgba(251,191,36,0.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px',
      }}>
        {tournamentLogo && (
          <img
            src={tournamentLogo}
            alt="Logo"
            style={{
              height: '56px',
              width: 'auto',
              maxWidth: '160px',
              objectFit: 'contain',
              borderRadius: '8px',
            }}
          />
        )}
        <div>
          <h2 className="font-display" style={{ margin: 0, fontSize: '36px', color: '#f0fdf4', letterSpacing: '0.06em' }}>
            GRAND <span style={{ color: '#fbbf24' }}>FINAL</span>
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#94a3b8', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            {title}
          </p>
        </div>
      </div>

      {grandFinalMatch ? (
        <div style={{
          width: '100%', maxWidth: '540px',
          background: 'linear-gradient(180deg, rgba(251,191,36,0.14), rgba(4,20,15,0.92))',
          border: '2px solid #fbbf24', borderRadius: '18px', padding: '22px',
          boxShadow: '0 0 36px rgba(251,191,36,0.2)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '14px', color: '#fbbf24', fontSize: '18px', fontWeight: 700, letterSpacing: '0.08em' }}>
            <Crown size={20} color="#fbbf24" />
            <span className="font-display">CHAMPIONSHIP MATCH</span>
          </div>
          <MatchCard
            match={grandFinalMatch}
            allMatches={matches}
            bestOf={bestOf}
            onWin={onWin}
            onScore={onScore}
            onEditTeam={onEditTeam}
            onUpdateLogo={onUpdateLogo}
            onChangeBestOf={onChangeBestOf}
          />
        </div>
      ) : (
        <div style={{ color: '#64748b' }}>Belum ada match Grand Final.</div>
      )}

      {/* PANGGUNG CHAMPIONS + PIALA EMAS */}
      <div style={{
        width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center',
        padding: champion ? '40px 28px' : '28px 24px',
        borderRadius: '20px',
        background: champion
          ? 'radial-gradient(circle at 50% 0%, rgba(251,191,36,0.3) 0%, rgba(8,35,27,0.95) 68%)'
          : 'rgba(8, 35, 27, 0.65)',
        border: champion ? '2px solid #fbbf24' : '1px dashed #1b664f',
        boxShadow: champion ? '0 0 54px rgba(251,191,36,0.28)' : 'none',
        textAlign: 'center',
      }}>
        <div style={{
          width: champion ? '96px' : '64px', height: champion ? '96px' : '64px',
          borderRadius: '50%',
          background: champion ? 'rgba(251,191,36,0.2)' : 'rgba(52,211,153,0.08)',
          border: `2px solid ${champion ? '#fbbf24' : '#1b664f'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: '12px',
          boxShadow: champion ? '0 0 36px rgba(251,191,36,0.55)' : 'none',
        }}>
          <Trophy size={champion ? 50 : 30} color={champion ? '#fbbf24' : '#34d399'} />
        </div>

        <span className="font-display" style={{
          fontSize: '20px', letterSpacing: '0.24em',
          color: champion ? '#fbbf24' : '#64748b', fontWeight: 700,
        }}>
          {champion ? '★ CHAMPIONS ★' : 'MENUNGGU JUARA'}
        </span>

        {champion ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', marginTop: '14px', flexWrap: 'wrap' }}>
            {champion.logo && (
              <img src={champion.logo} alt={champion.name} style={{
                width: '70px', height: '70px', borderRadius: '16px', objectFit: 'cover',
                border: '2px solid #fbbf24', boxShadow: '0 0 24px rgba(251,191,36,0.45)',
              }} />
            )}
            <h1 className="font-display" style={{
              margin: 0, fontSize: '46px', color: '#f0fdf4',
              textShadow: '0 0 30px rgba(251,191,36,0.55)',
            }}>
              {champion.name}
            </h1>
          </div>
        ) : (
          <p style={{ margin: '8px 0 0', fontSize: '13px', color: '#64748b' }}>
            Tentukan pemenang di kartu Grand Final di atas untuk menampilkan juara.
          </p>
        )}

        {runnerUp && (
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px', marginTop: '18px',
            padding: '6px 18px', borderRadius: '999px',
            background: 'rgba(148,163,184,0.12)', border: '1px solid rgba(148,163,184,0.35)',
            fontSize: '13px', color: '#cbd5e1',
          }}>
            <Award size={15} color="#cbd5e1" />
            <span>Runner-Up: <strong style={{ color: '#f8fafc' }}>{runnerUp.name}</strong></span>
          </div>
        )}
      </div>
    </div>
  );
}