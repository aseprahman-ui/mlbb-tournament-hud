import React from 'react';
import { Shield, Radio } from 'lucide-react';
import { getWinsRequired } from '../utils/bracketLogic';

function getSlotPlaceholder(match, slotKey, allMatches = []) {
  if (!allMatches || allMatches.length === 0) return 'Menunggu Pemenang';

  const fromWin = allMatches.find(
    (m) => m.nextMatchId === match.id && m.nextSlot === slotKey
  );
  if (fromWin) return `Menang ${fromWin.label || fromWin.id}`;

  const fromLose = allMatches.find(
    (m) => m.loserNextMatchId === match.id && m.loserNextSlot === slotKey
  );
  if (fromLose) return `Kalah ${fromLose.label || fromLose.id}`;

  return 'Menunggu Pemenang';
}

export default function MatchCard({
  match,
  allMatches = [],
  bestOf = 3,
  isActive = false,
}) {
  const effectiveBestOf = match.bestOf || bestOf;
  const winsNeeded = getWinsRequired(effectiveBestOf);

  return (
    <div
      data-match-id={match.id}
      style={{
        background: '#08231b',
        border: isActive
          ? '2px solid #f87171'
          : match.winner
          ? '1px solid #34d399'
          : '1px solid #1b664f',
        borderRadius: '10px',
        overflow: 'hidden',
        boxShadow: isActive
          ? '0 0 22px rgba(248, 113, 113, 0.45)'
          : match.winner
          ? '0 0 14px rgba(52, 211, 153, 0.16)'
          : 'none',
        position: 'relative',
        zIndex: 2,
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      {/* BARIS HEADER KECIL: BERSIH (READ-ONLY) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '4px 6px',
          padding: '4px 9px',
          background: isActive ? 'rgba(248, 113, 113, 0.16)' : '#04140f',
          borderBottom: '1px solid #134636',
          fontSize: '10px',
          fontWeight: 700,
          letterSpacing: '0.04em',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ color: '#e2e8f0' }}>{match.label || match.id}</span>
          <span
            style={{
              background: 'rgba(52, 211, 153, 0.14)',
              color: '#34d399',
              border: '1px solid rgba(52, 211, 153, 0.35)',
              padding: '1px 5px',
              borderRadius: '4px',
              fontSize: '9px',
            }}
          >
            BO{effectiveBestOf} • {winsNeeded} Win
          </span>
          {isActive && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                background: '#f87171',
                color: '#04140f',
                padding: '1px 6px',
                borderRadius: '4px',
                fontSize: '9px',
                fontWeight: 800,
              }}
            >
              <Radio size={9} /> LIVE
            </span>
          )}
        </div>

        <div style={{ display: 'flex', gap: '6px' }}>
          {match.winToLabel && (
            <span style={{ color: '#34d399', whiteSpace: 'nowrap' }}>W→{match.winToLabel}</span>
          )}
          {match.loseToLabel && match.loseToLabel !== 'GUGUR' && (
            <span style={{ color: '#f87171', whiteSpace: 'nowrap' }}>L↓{match.loseToLabel}</span>
          )}
        </div>
      </div>

      {[
        { team: match.team1, score: match.score1, slotKey: 'team1', seed: match.seed1 },
        { team: match.team2, score: match.score2, slotKey: 'team2', seed: match.seed2 },
      ].map(({ team, score, slotKey, seed }, idx) => {
        const isWinner = match.winner && team && match.winner.id === team.id;
        const isLoser = match.winner && team && match.winner.id !== team.id;
        const placeholderText = !team ? getSlotPlaceholder(match, slotKey, allMatches) : '';
        const isLosePlaceholder = placeholderText.startsWith('Kalah ');

        return (
          <div
            key={idx}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              padding: '8px 10px',
              borderBottom: idx === 0 ? '1px solid #134636' : 'none',
              background: isWinner
                ? 'rgba(52, 211, 153, 0.18)'
                : isLoser
                ? 'rgba(248, 113, 113, 0.06)'
                : 'transparent',
            }}
          >
            {seed && (
              <span
                style={{
                  minWidth: '22px',
                  height: '20px',
                  padding: '0 4px',
                  borderRadius: '4px',
                  background: 'rgba(34, 211, 238, 0.14)',
                  border: '1px solid rgba(34, 211, 238, 0.45)',
                  color: '#22d3ee',
                  fontSize: '10px',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                #{seed}
              </span>
            )}

            {team && (
              <div
                style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '5px',
                  background: '#04140f',
                  border: `1px solid ${isWinner ? '#34d399' : '#1b664f'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  flexShrink: 0,
                }}
              >
                {team.logo ? (
                  <img
                    src={team.logo}
                    alt={team.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <Shield size={12} color="#34d399" />
                )}
              </div>
            )}

            <span
              style={{
                flex: 1,
                minWidth: 0,
                fontSize: '13px',
                color: isWinner
                  ? '#34d399'
                  : isLoser
                  ? '#94a3b8'
                  : team
                  ? '#f0fdf4'
                  : isLosePlaceholder
                  ? '#fca5a5'
                  : '#64748b',
                fontWeight: isWinner ? 700 : 500,
                fontStyle: !team ? 'italic' : 'normal',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                paddingRight: '6px',
              }}
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', paddingRight: '4px' }}>
                {team ? team.name : placeholderText}
              </span>

              {isWinner && (
                <span
                  style={{
                    background: '#34d399',
                    color: '#041d15',
                    fontSize: '9px',
                    fontWeight: 800,
                    padding: '1px 5px',
                    borderRadius: '4px',
                    flexShrink: 0,
                    fontStyle: 'normal',
                  }}
                >
                  WIN
                </span>
              )}
              {isLoser && (
                <span
                  style={{
                    background: 'rgba(248, 113, 113, 0.2)',
                    color: '#f87171',
                    fontSize: '9px',
                    fontWeight: 700,
                    padding: '1px 5px',
                    borderRadius: '4px',
                    flexShrink: 0,
                    fontStyle: 'normal',
                  }}
                >
                  {match.loseToLabel === 'GUGUR' ? 'OUT' : 'LOSE'}
                </span>
              )}
            </span>

            {/* SKOR READ-ONLY */}
            <div
              style={{
                minWidth: '30px',
                height: '24px',
                padding: '0 6px',
                borderRadius: '6px',
                background: '#04140f',
                color: isWinner ? '#34d399' : '#f0fdf4',
                border: `1px solid ${isWinner ? '#34d399' : '#1b664f'}`,
                fontSize: '12px',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {score}
            </div>
          </div>
        );
      })}
    </div>
  );
}