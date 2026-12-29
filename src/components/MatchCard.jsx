import React, { useState, useRef } from 'react';
import { Edit2, Check, X, Shield } from 'lucide-react';
import { compressImage } from '../utils/imageHelper';
import { getWinsRequired } from '../utils/bracketLogic';

function getSlotPlaceholder(match, slotKey, allMatches = []) {
  if (!allMatches || allMatches.length === 0) return 'Menunggu Pemenang';

  const fromWin = allMatches.find(
    (m) => m.nextMatchId === match.id && m.nextSlot === slotKey
  );
  if (fromWin) {
    return `Menang ${fromWin.label || fromWin.id}`;
  }

  const fromLose = allMatches.find(
    (m) => m.loserNextMatchId === match.id && m.loserNextSlot === slotKey
  );
  if (fromLose) {
    return `Kalah ${fromLose.label || fromLose.id}`;
  }

  return 'Menunggu Pemenang';
}

export default function MatchCard({
  match,
  allMatches = [],
  bestOf = 3,
  onWin,
  onScore,
  onEditTeam,
  onUpdateLogo,
  onChangeBestOf,
}) {
  const [editingTeamId, setEditingTeamId] = useState(null);
  const [tempName, setTempName] = useState('');
  const [uploadTargetId, setUploadTargetId] = useState(null);
  const fileInputRef = useRef(null);

  const effectiveBestOf = match.bestOf || bestOf;
  const winsNeeded = getWinsRequired(effectiveBestOf);

  const startEdit = (e, team) => {
    e.stopPropagation();
    setEditingTeamId(team.id);
    setTempName(team.name);
  };

  const saveEdit = (e, teamId) => {
    e?.stopPropagation();
    if (tempName.trim() && onEditTeam) {
      onEditTeam(teamId, tempName.trim());
    }
    setEditingTeamId(null);
  };

  const cancelEdit = (e) => {
    e.stopPropagation();
    setEditingTeamId(null);
  };

  const triggerLogoUpload = (e, teamId) => {
    e.stopPropagation();
    setUploadTargetId(teamId);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !uploadTargetId || !onUpdateLogo) return;
    try {
      const compressed = await compressImage(file, 128, 0.8);
      onUpdateLogo(uploadTargetId, compressed);
    } catch {
      alert('Gagal memproses gambar logo tim.');
    }
    e.target.value = '';
  };

  return (
    <div
      data-match-id={match.id}
      style={{
        background: '#08231b',
        border: match.winner ? '1px solid #34d399' : '1px solid #1b664f',
        borderRadius: '10px',
        overflow: 'hidden',
        boxShadow: match.winner ? '0 0 14px rgba(52, 211, 153, 0.16)' : 'none',
        position: 'relative',
        zIndex: 2,
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />

      {/* BARIS HEADER KECIL: KODE MATCH, INFO BO (BISA DIEDIT) & ARAH */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '4px 6px',
          padding: '4px 9px',
          background: '#04140f',
          borderBottom: '1px solid #134636',
          fontSize: '10px',
          fontWeight: 700,
          letterSpacing: '0.04em',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ color: '#e2e8f0' }}>{match.label || match.id}</span>
          {onChangeBestOf ? (
            <select
              value={effectiveBestOf}
              onChange={(e) => onChangeBestOf(match.id, Number(e.target.value))}
              title="Ubah format BO khusus pertandingan ini"
              style={{
                background: 'rgba(52, 211, 153, 0.14)',
                color: '#34d399',
                border: '1px solid rgba(52, 211, 153, 0.45)',
                borderRadius: '4px',
                padding: '1px 4px',
                fontSize: '9px',
                fontWeight: 700,
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              <option value={1} style={{ background: '#04140f', color: '#f0fdf4' }}>BO1 • 1 Win</option>
              <option value={3} style={{ background: '#04140f', color: '#f0fdf4' }}>BO3 • 2 Win</option>
              <option value={5} style={{ background: '#04140f', color: '#f0fdf4' }}>BO5 • 3 Win</option>
            </select>
          ) : (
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
        { team: match.team1, score: match.score1, slot: 'score1', slotKey: 'team1' },
        { team: match.team2, score: match.score2, slot: 'score2', slotKey: 'team2' },
      ].map(({ team, score, slot, slotKey }, idx) => {
        const isWinner = match.winner && team && match.winner.id === team.id;
        const isLoser = match.winner && team && match.winner.id !== team.id;
        const isEditing = team && editingTeamId === team.id;
        const placeholderText = !team ? getSlotPlaceholder(match, slotKey, allMatches) : '';
        const isLosePlaceholder = placeholderText.startsWith('Kalah ');

        return (
          <div
            key={idx}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '7px',
              padding: '7px 10px',
              borderBottom: idx === 0 ? '1px solid #134636' : 'none',
              background: isWinner
                ? 'rgba(52, 211, 153, 0.18)'
                : isLoser
                ? 'rgba(248, 113, 113, 0.06)'
                : 'transparent',
            }}
          >
            {team && (
              <button
                type="button"
                onClick={(e) => triggerLogoUpload(e, team.id)}
                title="Klik untuk upload/ganti logo tim"
                style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '5px',
                  padding: 0,
                  background: '#04140f',
                  border: `1px solid ${isWinner ? '#34d399' : '#1b664f'}`,
                  cursor: 'pointer',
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
              </button>
            )}

            {isEditing ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flex: 1, minWidth: 0 }}>
                <input
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveEdit(e, team.id);
                    if (e.key === 'Escape') cancelEdit(e);
                  }}
                  autoFocus
                  style={{
                    flex: 1,
                    minWidth: 0,
                    background: '#04140f',
                    color: '#f0fdf4',
                    border: '1px solid #34d399',
                    borderRadius: '4px',
                    padding: '3px 6px',
                    fontSize: '12px',
                    fontFamily: 'inherit',
                  }}
                />
                <button
                  onClick={(e) => saveEdit(e, team.id)}
                  style={{
                    background: '#34d399',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '3px 4px',
                    color: '#041d15',
                    cursor: 'pointer',
                    display: 'flex',
                    flexShrink: 0,
                  }}
                >
                  <Check size={12} />
                </button>
                <button
                  onClick={cancelEdit}
                  style={{
                    background: '#1e293b',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '3px 4px',
                    color: '#fff',
                    cursor: 'pointer',
                    display: 'flex',
                    flexShrink: 0,
                  }}
                >
                  <X size={12} />
                </button>
              </div>
            ) : (
              <>
                <span
                  onClick={() => team && onWin(match.id, team)}
                  title={team ? 'Klik untuk langsung meloloskan tim' : ''}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    fontSize: '13px',
                    cursor: team ? 'pointer' : 'default',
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

                  {/* LABEL PEMENANG / KALAH */}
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

                {team && (
                  <button
                    onClick={(e) => startEdit(e, team)}
                    title="Ubah nama tim"
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#64748b',
                      cursor: 'pointer',
                      padding: '2px',
                      display: 'flex',
                      flexShrink: 0,
                    }}
                  >
                    <Edit2 size={12} />
                  </button>
                )}
              </>
            )}

            <input
              type="number"
              min="0"
              value={score}
              onChange={(e) => onScore(match.id, slot, e.target.value)}
              style={{
                width: '36px',
                textAlign: 'center',
                background: '#04140f',
                color: isWinner ? '#34d399' : '#f0fdf4',
                border: `1px solid ${isWinner ? '#34d399' : '#1b664f'}`,
                borderRadius: '6px',
                padding: '3px',
                fontSize: '12px',
                fontWeight: 700,
                flexShrink: 0,
              }}
            />
          </div>
        );
      })}
    </div>
  );
}