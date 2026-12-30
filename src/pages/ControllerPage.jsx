import React, { useState, useRef } from 'react';
import { Sliders, Radio, Plus, Minus, Trophy, Search, RotateCcw, Download, Upload } from 'lucide-react';
import TeamSidebar from '../components/TeamSidebar';
import { getWinsRequired } from '../utils/bracketLogic';

export default function ControllerPage({
  teams,
  format,
  bestOf,
  matches,
  activeMatchId,
  onFormatChange,
  onBestOfChange,
  onAddTeams,
  onEditTeam,
  onUpdateSeed,
  onUpdateLogo,
  onDeleteTeam,
  onClearTeams,
  onFillSample,
  onGenerate,
  onGenerateBySeed,
  onSetActiveMatch,
  onWin,
  onScore,
  onChangeBestOf,
  onExport,
  onImport,
}) {
  const [filterBracket, setFilterBracket] = useState('all');
  const [search, setSearch] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file && onImport) {
      onImport(file);
    }
    e.target.value = '';
  };

  const filteredMatches = matches.filter((m) => {
    const matchBracket =
      filterBracket === 'all' ||
      (filterBracket === 'upper' && (!m.bracket || m.bracket === 'upper')) ||
      m.bracket === filterBracket;
    if (!matchBracket) return false;

    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (m.label || m.id).toLowerCase().includes(q) ||
      m.team1?.name?.toLowerCase().includes(q) ||
      m.team2?.name?.toLowerCase().includes(q)
    );
  });

  const activeMatch = matches.find((m) => m.id === activeMatchId);

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '320px 1fr',
      gap: '20px',
      height: '100%',
      minHeight: 0,
      alignItems: 'stretch',
    }}>
      {/* KOLOM KIRI: SEMUA PENGATURAN TIM, FORMAT, SERI BO, & GENERATE BAGAN */}
      <div style={{ minHeight: 0, height: '100%' }}>
        <TeamSidebar
          teams={teams}
          format={format}
          bestOf={bestOf}
          onFormatChange={onFormatChange}
          onBestOfChange={onBestOfChange}
          onAddTeams={onAddTeams}
          onEditTeam={onEditTeam}
          onUpdateSeed={onUpdateSeed}
          onUpdateLogo={onUpdateLogo}
          onDeleteTeam={onDeleteTeam}
          onClearTeams={onClearTeams}
          onFillSample={onFillSample}
          onGenerate={onGenerate}
          onGenerateBySeed={onGenerateBySeed}
        />
      </div>

      {/* KOLOM KANAN: KONTROL PERTANDINGAN AKTIF (LIVE), SKOR, & BO */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        overflowY: 'auto',
        paddingRight: '4px',
        minHeight: 0,
      }}>
        {/* HEADER CONTROLLER */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px',
          padding: '14px 18px', borderRadius: '14px',
          background: 'rgba(4, 20, 15, 0.9)', border: '1px solid rgba(52, 211, 153, 0.45)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '34px', height: '34px', borderRadius: '10px',
              background: 'rgba(52, 211, 153, 0.16)', border: '1px solid #34d399',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399',
            }}>
              <Sliders size={17} />
            </div>
            <div>
              <h2 className="font-display" style={{ margin: 0, fontSize: '22px', color: '#f0fdf4' }}>
                PANEL <span style={{ color: '#34d399' }}>CONTROLLER</span>
              </h2>
              <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8' }}>
                Semua pengaturan tim &amp; skor di sini • Halaman Bagan 100% bersih &amp; otomatis sinkron
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              onClick={onExport}
              title="Download Backup JSON"
              style={{
                display: 'flex', alignItems: 'center', gap: '5px',
                padding: '6px 11px', borderRadius: '8px', fontSize: '11px', fontWeight: 700,
                background: 'rgba(52, 211, 153, 0.14)', color: '#34d399',
                border: '1px solid rgba(52, 211, 153, 0.45)', cursor: 'pointer',
              }}
            >
              <Download size={13} /> Backup JSON
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              title="Upload / Restore Backup JSON"
              style={{
                display: 'flex', alignItems: 'center', gap: '5px',
                padding: '6px 11px', borderRadius: '8px', fontSize: '11px', fontWeight: 700,
                background: 'rgba(34, 211, 238, 0.14)', color: '#22d3ee',
                border: '1px solid rgba(34, 211, 238, 0.45)', cursor: 'pointer',
              }}
            >
              <Upload size={13} /> Upload JSON
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />

            <div style={{ position: 'relative' }}>
              <Search size={13} color="#64748b" style={{ position: 'absolute', left: '10px', top: '9px' }} />
              <input
                type="text"
                placeholder="Cari match / tim..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  padding: '6px 10px 6px 30px', borderRadius: '8px', fontSize: '12px',
                  background: '#04140f', color: '#f0fdf4', border: '1px solid #1b664f',
                }}
              />
            </div>
            <select
              value={filterBracket}
              onChange={(e) => setFilterBracket(e.target.value)}
              style={{
                padding: '6px 10px', borderRadius: '8px', fontSize: '12px',
                background: '#04140f', color: '#34d399', border: '1px solid #1b664f', fontWeight: 600,
              }}
            >
              <option value="all">Semua Bracket</option>
              <option value="upper">Upper Bracket</option>
              <option value="lower">Lower Bracket</option>
              <option value="final">Grand Final</option>
              <option value="group">Liga / Round Robin</option>
            </select>
          </div>
        </div>

        {/* SPOTLIGHT PERTANDINGAN AKTIF (LIVE) */}
        {activeMatch && (
          <div style={{
            padding: '16px 18px', borderRadius: '14px',
            background: 'linear-gradient(90deg, rgba(248,113,113,0.12), rgba(4,20,15,0.95), rgba(248,113,113,0.12))',
            border: '2px solid #f87171', boxShadow: '0 0 24px rgba(248, 113, 113, 0.2)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f87171', fontWeight: 800, fontSize: '12px', letterSpacing: '0.08em' }}>
                <Radio size={16} /> PERTANDINGAN AKTIF (LIVE): {activeMatch.label || activeMatch.id}
              </div>
              <button
                onClick={() => onSetActiveMatch(null)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '5px',
                  background: 'rgba(148,163,184,0.15)', color: '#cbd5e1',
                  border: '1px solid rgba(148,163,184,0.3)', borderRadius: '6px',
                  padding: '4px 10px', fontSize: '11px', fontWeight: 600, cursor: 'pointer',
                }}
              >
                <RotateCcw size={12} /> Matikan LIVE
              </button>
            </div>
            <MatchControlRow
              match={activeMatch}
              isActive
              bestOf={bestOf}
              onSetActiveMatch={onSetActiveMatch}
              onWin={onWin}
              onScore={onScore}
              onChangeBestOf={onChangeBestOf}
            />
          </div>
        )}

        {/* DAFTAR SEMUA PERTANDINGAN */}
        {matches.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b', border: '1px dashed #1b664f', borderRadius: '14px' }}>
            Belum ada pertandingan. Tambah tim di panel kiri lalu klik <b>ACAK &amp; BUAT BAGAN</b> atau <b>BUAT SESUAI NOMOR</b>.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '14px' }}>
            {filteredMatches.map((m) => (
              <MatchControlRow
                key={m.id}
                match={m}
                isActive={m.id === activeMatchId}
                bestOf={bestOf}
                onSetActiveMatch={onSetActiveMatch}
                onWin={onWin}
                onScore={onScore}
                onChangeBestOf={onChangeBestOf}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MatchControlRow({
  match,
  isActive,
  bestOf,
  onSetActiveMatch,
  onWin,
  onScore,
  onChangeBestOf,
}) {
  const effectiveBestOf = match.bestOf || bestOf;
  const winsNeeded = getWinsRequired(effectiveBestOf);

  return (
    <div style={{
      background: '#08231b',
      border: isActive ? '1.5px solid #f87171' : match.winner ? '1px solid #34d399' : '1px solid #1b664f',
      borderRadius: '12px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontWeight: 800, fontSize: '12px', color: '#f0fdf4' }}>{match.label || match.id}</span>
          <select
            value={effectiveBestOf}
            onChange={(e) => onChangeBestOf(match.id, Number(e.target.value))}
            style={{
              background: '#04140f', color: '#34d399', border: '1px solid rgba(52,211,153,0.45)',
              borderRadius: '5px', padding: '2px 6px', fontSize: '10px', fontWeight: 700, cursor: 'pointer',
            }}
          >
            <option value={1}>BO1 ({getWinsRequired(1)}W)</option>
            <option value={3}>BO3 ({getWinsRequired(3)}W)</option>
            <option value={5}>BO5 ({getWinsRequired(5)}W)</option>
          </select>
        </div>

        <button
          onClick={() => onSetActiveMatch(isActive ? null : match.id)}
          style={{
            display: 'flex', alignItems: 'center', gap: '5px',
            padding: '4px 9px', borderRadius: '6px', cursor: 'pointer',
            fontSize: '10px', fontWeight: 800, letterSpacing: '0.04em',
            background: isActive ? '#f87171' : 'rgba(248, 113, 113, 0.12)',
            color: isActive ? '#04140f' : '#f87171',
            border: '1px solid rgba(248, 113, 113, 0.5)',
          }}
        >
          <Radio size={11} /> {isActive ? 'LIVE' : 'SET AKTIF'}
        </button>
      </div>

      {[
        { team: match.team1, score: match.score1, slot: 'score1', label: 'TIM 1' },
        { team: match.team2, score: match.score2, slot: 'score2', label: 'TIM 2' },
      ].map(({ team, score, slot, label }) => {
        const isWinner = match.winner && team && match.winner.id === team.id;
        return (
          <div key={slot} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px',
            padding: '7px 10px', borderRadius: '8px',
            background: isWinner ? 'rgba(52, 211, 153, 0.16)' : '#04140f',
            border: `1px solid ${isWinner ? '#34d399' : '#134636'}`,
          }}>
            <span style={{
              flex: 1, minWidth: 0, fontSize: '13px', fontWeight: isWinner ? 700 : 500,
              color: isWinner ? '#34d399' : team ? '#f0fdf4' : '#64748b',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>
              {team ? team.name : `(${label} Kosong)`}
            </span>

            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
              <button
                onClick={() => onScore(match.id, slot, Math.max(0, (score || 0) - 1))}
                style={stepBtnStyle}
                title="Kurangi skor"
              >
                <Minus size={12} />
              </button>
              <input
                type="number"
                min="0"
                value={score}
                onChange={(e) => onScore(match.id, slot, e.target.value)}
                style={{
                  width: '36px', textAlign: 'center', background: '#08231b',
                  color: '#f0fdf4', border: '1px solid #1b664f', borderRadius: '5px',
                  padding: '3px', fontSize: '12px', fontWeight: 700,
                }}
              />
              <button
                onClick={() => onScore(match.id, slot, (score || 0) + 1)}
                style={stepBtnStyle}
                title="Tambah skor"
              >
                <Plus size={12} />
              </button>

              {team && (
                <button
                  onClick={() => onWin(match.id, team)}
                  style={{
                    marginLeft: '4px', display: 'flex', alignItems: 'center', gap: '3px',
                    padding: '4px 7px', borderRadius: '5px', cursor: 'pointer',
                    fontSize: '10px', fontWeight: 800,
                    background: isWinner ? '#34d399' : 'rgba(52, 211, 153, 0.14)',
                    color: isWinner ? '#041d15' : '#34d399',
                    border: '1px solid rgba(52, 211, 153, 0.45)',
                  }}
                  title={`Langsung menangkan ${team.name} (target ${winsNeeded} win)`}
                >
                  <Trophy size={10} /> WIN
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

const stepBtnStyle = {
  width: '24px', height: '24px', borderRadius: '5px',
  background: '#08231b', color: '#34d399', border: '1px solid #1b664f',
  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
};