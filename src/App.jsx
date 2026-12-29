import React, { useState, useEffect } from 'react';
import { Trophy, GitBranch, Shield, Swords, Crown, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import Header from './components/Header';
import TeamSidebar from './components/TeamSidebar';
import BracketView from './components/BracketView';
import StandingsView from './components/StandingsView';
import Top8Page from './pages/Top8Page';
import Top4Page from './pages/Top4Page';
import GrandFinalPage from './pages/GrandFinalPage';
import { SAMPLE_TEAMS, generateMatches, getWinsRequired } from './utils/bracketLogic';

function safeLoad(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function safeSave(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (err) {
    console.warn(`Gagal menyimpan ${key}:`, err);
  }
}

const ROUTES = [
  { path: '#/kualifikasi', label: '1. Kualifikasi', icon: GitBranch, color: '#34d399' },
  { path: '#/8-besar', label: '2. 8 Besar', icon: Shield, color: '#22d3ee' },
  { path: '#/4-besar', label: '3. 4 Besar', icon: Swords, color: '#34d399' },
  { path: '#/grand-final', label: '4. Grand Final', icon: Crown, color: '#fbbf24' },
];

export default function App() {
  const [route, setRoute] = useState(() => window.location.hash || '#/kualifikasi');
  const [showSidebar, setShowSidebar] = useState(true);
  const [title, setTitle] = useState(() => localStorage.getItem('mlbb_title') || 'MLBB TOURNAMENT HUD');
  const [tournamentLogo, setTournamentLogo] = useState(() => localStorage.getItem('mlbb_tournament_logo') || '');
  const [teams, setTeams] = useState(() => safeLoad('mlbb_teams', []));
  const [format, setFormat] = useState(() => localStorage.getItem('mlbb_format') || 'single');
  const [bestOf, setBestOf] = useState(() => Number(localStorage.getItem('mlbb_bestof')) || 3);
  const [matches, setMatches] = useState(() => safeLoad('mlbb_matches', []));

  useEffect(() => {
    const onHashChange = () => setRoute(window.location.hash || '#/kualifikasi');
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => { safeSave('mlbb_title', title); }, [title]);
  useEffect(() => {
    try {
      if (tournamentLogo) localStorage.setItem('mlbb_tournament_logo', tournamentLogo);
      else localStorage.removeItem('mlbb_tournament_logo');
    } catch (err) {
      console.warn('Logo turnamen terlalu besar:', err);
    }
  }, [tournamentLogo]);
  useEffect(() => { safeSave('mlbb_teams', JSON.stringify(teams)); }, [teams]);
  useEffect(() => { safeSave('mlbb_format', format); }, [format]);
  useEffect(() => { safeSave('mlbb_bestof', String(bestOf)); }, [bestOf]);
  useEffect(() => { safeSave('mlbb_matches', JSON.stringify(matches)); }, [matches]);

  const navigate = (path) => {
    window.location.hash = path;
    setRoute(path);
  };

  const handleAddTeams = (names) => {
    const newEntries = names.map((name, i) => ({
      id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      logo: null,
    }));
    setTeams((prev) => [...prev, ...newEntries]);
  };

  const handleEditTeam = (id, newName) => {
    setTeams((prev) => prev.map((t) => (t.id === id ? { ...t, name: newName } : t)));
    setMatches((prev) =>
      prev.map((m) => ({
        ...m,
        team1: m.team1?.id === id ? { ...m.team1, name: newName } : m.team1,
        team2: m.team2?.id === id ? { ...m.team2, name: newName } : m.team2,
        winner: m.winner?.id === id ? { ...m.winner, name: newName } : m.winner,
      }))
    );
  };

  const handleUpdateLogo = (id, logoDataUrl) => {
    setTeams((prev) => prev.map((t) => (t.id === id ? { ...t, logo: logoDataUrl } : t)));
    setMatches((prev) =>
      prev.map((m) => ({
        ...m,
        team1: m.team1?.id === id ? { ...m.team1, logo: logoDataUrl } : m.team1,
        team2: m.team2?.id === id ? { ...m.team2, logo: logoDataUrl } : m.team2,
        winner: m.winner?.id === id ? { ...m.winner, logo: logoDataUrl } : m.winner,
      }))
    );
  };

  const handleDeleteTeam = (id) => {
    setTeams((prev) => prev.filter((t) => t.id !== id));
  };

  const handleFillSample = () => {
    setTeams(SAMPLE_TEAMS.map((name, i) => ({ id: `${Date.now()}-${i}`, name, logo: null })));
  };

  const handleGenerate = () => {
    if (teams.length < 2) {
      alert('Minimal tambahkan 2 tim dulu mang!');
      return;
    }
    setMatches(generateMatches(teams, format));
    navigate('#/kualifikasi');
  };

  const advanceTeams = (updated, current, winner) => {
    current.winner = winner;
    if (current.nextMatchId && current.nextSlot) {
      const next = updated.find((m) => m.id === current.nextMatchId);
      if (next) next[current.nextSlot] = winner;
    }
    if (current.loserNextMatchId && current.loserNextSlot) {
      const loser = current.team1?.id === winner.id ? current.team2 : current.team1;
      if (loser) {
        const loserMatch = updated.find((m) => m.id === current.loserNextMatchId);
        if (loserMatch) loserMatch[current.loserNextSlot] = loser;
      }
    }
  };

  const resetDownstream = (updated, match) => {
    const prevWinner = match.winner;
    if (!prevWinner) return;

    const prevLoser =
      match.team1?.id === prevWinner.id ? match.team2 : match.team1;
    match.winner = null;

    if (match.nextMatchId && match.nextSlot) {
      const next = updated.find((m) => m.id === match.nextMatchId);
      if (next && next[match.nextSlot]?.id === prevWinner.id) {
        if (next.winner) resetDownstream(updated, next);
        next[match.nextSlot] = null;
      }
    }

    if (prevLoser && match.loserNextMatchId && match.loserNextSlot) {
      const loserMatch = updated.find((m) => m.id === match.loserNextMatchId);
      if (loserMatch && loserMatch[match.loserNextSlot]?.id === prevLoser.id) {
        if (loserMatch.winner) resetDownstream(updated, loserMatch);
        loserMatch[match.loserNextSlot] = null;
      }
    }
  };

  const setWinner = (matchId, team) => {
    if (!team) return;
    setMatches((prev) => {
      const updated = prev.map((m) => ({ ...m }));
      const current = updated.find((m) => m.id === matchId);
      if (!current) return prev;
      if (current.winner && current.winner.id !== team.id) {
        resetDownstream(updated, current);
      }
      advanceTeams(updated, current, team);
      return updated;
    });
  };

  const handleScore = (matchId, slot, value) => {
    const val = Math.max(0, parseInt(value) || 0);
    setMatches((prev) => {
      const updated = prev.map((m) => ({ ...m }));
      const current = updated.find((m) => m.id === matchId);
      if (!current) return prev;
      const effectiveBestOf = current.bestOf || bestOf;
      const winsNeeded = getWinsRequired(effectiveBestOf);
      current[slot] = val;
      if (current.team1 && current.team2) {
        if (current.score1 >= winsNeeded && current.score1 > current.score2) {
          if (current.winner?.id !== current.team1.id) {
            if (current.winner) resetDownstream(updated, current);
            advanceTeams(updated, current, current.team1);
          }
        } else if (current.score2 >= winsNeeded && current.score2 > current.score1) {
          if (current.winner?.id !== current.team2.id) {
            if (current.winner) resetDownstream(updated, current);
            advanceTeams(updated, current, current.team2);
          }
        } else if (current.winner) {
          resetDownstream(updated, current);
        }
      }
      return updated;
    });
  };

  const handleChangeMatchBestOf = (matchId, newBestOf) => {
    const winsNeeded = getWinsRequired(newBestOf);
    setMatches((prev) => {
      const updated = prev.map((m) => ({ ...m }));
      const current = updated.find((m) => m.id === matchId);
      if (!current) return prev;
      current.bestOf = newBestOf;
      if (current.team1 && current.team2) {
        if (current.score1 >= winsNeeded && current.score1 > current.score2) {
          if (current.winner?.id !== current.team1.id) {
            if (current.winner) resetDownstream(updated, current);
            advanceTeams(updated, current, current.team1);
          }
        } else if (current.score2 >= winsNeeded && current.score2 > current.score1) {
          if (current.winner?.id !== current.team2.id) {
            if (current.winner) resetDownstream(updated, current);
            advanceTeams(updated, current, current.team2);
          }
        } else if (current.winner) {
          resetDownstream(updated, current);
        }
      }
      return updated;
    });
  };

  const handleExport = () => {
    const data = JSON.stringify({ title, tournamentLogo, format, bestOf, teams, matches }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/\s+/g, '-')}-backup.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const isQualifyPage = route === '#/kualifikasi' || route === '' || route === '#/';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', padding: '14px 22px' }}>
      <Header
        title={title}
        logo={tournamentLogo}
        onTitleChange={setTitle}
        onLogoChange={setTournamentLogo}
        onReset={() => setMatches([])}
        onExport={handleExport}
      />

      {/* BAR NAVIGASI HALAMAN TERPISAH (CENTER) + TOMBOL HIDE SIDEBAR */}
      <nav style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
        flexWrap: 'wrap',
        marginBottom: '14px',
        padding: '8px 12px',
        background: 'rgba(5, 22, 17, 0.9)',
        border: '1px solid #134636',
        borderRadius: '12px',
      }}>
        {/* Tombol Hide / Show Sidebar (hanya muncul di halaman Kualifikasi) */}
        <div style={{ minWidth: '150px' }}>
          {isQualifyPage && (
            <button
              onClick={() => setShowSidebar((prev) => !prev)}
              style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                padding: '8px 14px', borderRadius: '9px', cursor: 'pointer',
                fontWeight: 700, fontSize: '12px',
                background: showSidebar ? '#08231b' : '#34d399',
                color: showSidebar ? '#34d399' : '#041d15',
                border: '1px solid #34d399',
              }}
            >
              {showSidebar ? <PanelLeftClose size={15} /> : <PanelLeftOpen size={15} />}
              {showSidebar ? 'Sembunyikan Panel' : 'Tampilkan Panel'}
            </button>
          )}
        </div>

        {/* 4 Tombol Halaman di Tengah */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', flex: 1 }}>
          {ROUTES.map(({ path, label, icon: Icon, color }) => {
            const active = route === path || (path === '#/kualifikasi' && isQualifyPage);
            return (
              <button
                key={path}
                onClick={() => navigate(path)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '7px',
                  padding: '8px 16px', borderRadius: '9px', cursor: 'pointer',
                  fontWeight: 700, fontSize: '12px',
                  background: active ? color : '#08231b',
                  color: active ? '#041d15' : color,
                  border: `1px solid ${active ? color : `${color}55`}`,
                  boxShadow: active ? `0 0 14px ${color}44` : 'none',
                }}
              >
                <Icon size={15} /> {label}
              </button>
            );
          })}
        </div>

        {/* Spacer kanan biar tombol tetap pas di tengah */}
        <div style={{ minWidth: '150px' }} />
      </nav>

      {/* ISI HALAMAN */}
      {isQualifyPage ? (
        <div style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: showSidebar ? '320px 1fr' : '1fr',
          gap: '20px',
          minHeight: 0,
        }}>
          {showSidebar && (
            <TeamSidebar
              teams={teams}
              format={format}
              bestOf={bestOf}
              onFormatChange={setFormat}
              onBestOfChange={setBestOf}
              onAddTeams={handleAddTeams}
              onEditTeam={handleEditTeam}
              onUpdateLogo={handleUpdateLogo}
              onDeleteTeam={handleDeleteTeam}
              onClearTeams={() => setTeams([])}
              onFillSample={handleFillSample}
              onGenerate={handleGenerate}
            />
          )}
          <main style={{
            background: 'rgba(5, 22, 17, 0.85)', border: '1px solid #134636',
            borderRadius: '14px', padding: '22px', overflow: 'auto', height: '100%',
          }}>
            {matches.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '90px 20px', color: '#64748b' }}>
                <Trophy size={56} color="#134636" style={{ marginBottom: '12px' }} />
                <h2 style={{ margin: '0 0 6px', fontSize: '24px', color: '#f0fdf4' }}>
                  SIAP MULAI <span style={{ color: '#34d399' }}>TURNAMEN</span>
                </h2>
                <p style={{ margin: 0, fontSize: '14px' }}>
                  Tambahkan tim &amp; logo lalu klik <b style={{ color: '#34d399' }}>ACAK &amp; BUAT BAGAN</b>.
                </p>
              </div>
            ) : format === 'round_robin' ? (
              <StandingsView
                teams={teams} matches={matches} bestOf={bestOf}
                onWin={setWinner} onScore={handleScore}
                onEditTeam={handleEditTeam} onUpdateLogo={handleUpdateLogo}
                onChangeBestOf={handleChangeMatchBestOf}
              />
            ) : (
              <BracketView
                matches={matches} bestOf={bestOf}
                onWin={setWinner} onScore={handleScore}
                onEditTeam={handleEditTeam} onUpdateLogo={handleUpdateLogo}
                onChangeBestOf={handleChangeMatchBestOf}
              />
            )}
          </main>
        </div>
      ) : (
        <main style={{
          flex: 1, background: 'rgba(5, 22, 17, 0.88)', border: '1px solid #134636',
          borderRadius: '14px', padding: '24px', overflow: 'auto', minHeight: 0,
        }}>
          {route === '#/8-besar' && (
            <Top8Page
              title={title} format={format} matches={matches} bestOf={bestOf}
              onWin={setWinner} onScore={handleScore}
              onEditTeam={handleEditTeam} onUpdateLogo={handleUpdateLogo}
              onChangeBestOf={handleChangeMatchBestOf}
            />
          )}
          {route === '#/4-besar' && (
            <Top4Page
              title={title} format={format} matches={matches} bestOf={bestOf}
              onWin={setWinner} onScore={handleScore}
              onEditTeam={handleEditTeam} onUpdateLogo={handleUpdateLogo}
              onChangeBestOf={handleChangeMatchBestOf}
            />
          )}
          {route === '#/grand-final' && (
            <GrandFinalPage
              title={title} tournamentLogo={tournamentLogo} format={format} matches={matches} bestOf={bestOf}
              onWin={setWinner} onScore={handleScore}
              onEditTeam={handleEditTeam} onUpdateLogo={handleUpdateLogo}
              onChangeBestOf={handleChangeMatchBestOf}
            />
          )}
        </main>
      )}
    </div>
  );
}