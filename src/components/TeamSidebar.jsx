import React, { useState, useRef } from 'react';
import { Plus, Trash2, Edit2, Check, X, Users, Shuffle, Search, ImagePlus, ListOrdered } from 'lucide-react';
import { compressImage } from '../utils/imageHelper';

export default function TeamSidebar({
  teams,
  format,
  bestOf,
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
}) {
  const [bulkMode, setBulkMode] = useState(true);
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [uploadTargetId, setUploadTargetId] = useState(null);
  const fileInputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const names = bulkMode
      ? inputText.split(/[\n,]+/).map((n) => n.trim()).filter(Boolean)
      : [inputText.trim()];

    if (names.length > 0) {
      onAddTeams(names);
      setInputText('');
    }
  };

  const handleSaveEdit = () => {
    if (editingName.trim()) {
      onEditTeam(editingId, editingName.trim());
    }
    setEditingId(null);
  };

  const triggerLogoUpload = (teamId) => {
    setUploadTargetId(teamId);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !uploadTargetId) return;
    try {
      const compressed = await compressImage(file, 128, 0.8);
      onUpdateLogo(uploadTargetId, compressed);
    } catch {
      alert('Gagal memproses gambar logo tim.');
    }
    e.target.value = '';
  };

  const filteredTeams = teams.filter((t) =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <aside style={{
      background: 'rgba(5, 22, 17, 0.92)',
      border: '1px solid #134636',
      borderRadius: '14px',
      padding: '16px',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      overflowY: 'auto'
    }}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />

      {/* Pengaturan Format & BO */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px', gap: '8px', marginBottom: '12px' }}>
        <div>
          <label style={labelStyle}>Format Turnamen</label>
          <select value={format} onChange={(e) => onFormatChange(e.target.value)} style={inputStyle}>
            <option value="single">Sistem Gugur</option>
            <option value="double">Gugur Ganda</option>
            <option value="round_robin">Liga / Round Robin</option>
          </select>
        </div>
        <div>
          <label style={labelStyle}>Seri</label>
          <select value={bestOf} onChange={(e) => onBestOfChange(Number(e.target.value))} style={inputStyle}>
            <option value={1}>BO1</option>
            <option value={3}>BO3</option>
            <option value={5}>BO5</option>
          </select>
        </div>
      </div>

      {/* Switch Mode Input */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
        <button type="button" onClick={() => setBulkMode(false)} style={tabStyle(!bulkMode)}>
          Satu per Satu
        </button>
        <button type="button" onClick={() => setBulkMode(true)} style={tabStyle(bulkMode)}>
          Banyak Sekaligus
        </button>
      </div>

      {/* Form Input */}
      <form onSubmit={handleSubmit} style={{ marginBottom: '10px' }}>
        {bulkMode ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <textarea
              rows={3}
              placeholder={'Paste banyak tim (per baris atau koma):\nRRQ Hoshi\nONIC, EVOS'}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              style={{ ...inputStyle, resize: 'none' }}
            />
            <button type="submit" style={primaryBtnSmall}>
              <Plus size={15} /> Tambah Semua Tim
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '6px' }}>
            <input
              type="text"
              placeholder="Nama Tim Baru..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              style={{ ...inputStyle, flex: 1 }}
            />
            <button type="submit" style={{ ...primaryBtnSmall, width: '42px', padding: 0 }}>
              <Plus size={18} />
            </button>
          </div>
        )}
      </form>

      <button
        onClick={onFillSample}
        style={{
          width: '100%', marginBottom: '12px', padding: '7px', borderRadius: '8px',
          background: 'rgba(52, 211, 153, 0.08)', color: '#34d399',
          border: '1px dashed #34d399', cursor: 'pointer', fontSize: '12px', fontWeight: 600
        }}
      >
        Isi 8 Tim Contoh (MPL)
      </button>

      {/* Header Daftar Tim + Search */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px', fontSize: '12px', color: '#94a3b8' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', textTransform: 'uppercase' }}>
          <Users size={14} color="#34d399" /> Tim ({teams.length})
        </span>
        {teams.length > 0 && (
          <button onClick={onClearTeams} style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '11px', fontWeight: 600 }}>
            Hapus Semua
          </button>
        )}
      </div>

      <p style={{ fontSize: '10px', color: '#64748b', margin: '0 0 8px' }}>
        Isi kolom <b style={{ color: '#22d3ee' }}>#</b> untuk nomor konclong (1 vs 2, 3 vs 4, dst).
      </p>

      {teams.length > 3 && (
        <div style={{ position: 'relative', marginBottom: '8px' }}>
          <Search size={13} color="#64748b" style={{ position: 'absolute', left: '10px', top: '9px' }} />
          <input
            type="text"
            placeholder="Cari tim..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ ...inputStyle, padding: '6px 10px 6px 30px', fontSize: '12px' }}
          />
        </div>
      )}

      {/* List Tim */}
      <div style={{ flex: 1, minHeight: '100px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '5px', marginBottom: '12px' }}>
        {filteredTeams.map((team, idx) => (
          <div key={team.id} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px',
            background: '#08231b', padding: '6px 8px', borderRadius: '8px', border: '1px solid #134636'
          }}>
            {/* INPUT NOMOR KONCLONG */}
            <input
              type="number"
              min="1"
              placeholder={String(idx + 1)}
              value={team.seed ?? ''}
              onChange={(e) => onUpdateSeed && onUpdateSeed(team.id, e.target.value)}
              title="Nomor Konclong / Undian (misal: 1 ketemu 2, 3 ketemu 4)"
              style={{
                width: '36px',
                padding: '4px 2px',
                textAlign: 'center',
                borderRadius: '6px',
                background: '#04140f',
                color: '#22d3ee',
                border: '1px solid rgba(34, 211, 238, 0.45)',
                fontSize: '11px',
                fontWeight: 700,
                flexShrink: 0,
              }}
            />

            <button
              type="button"
              onClick={() => triggerLogoUpload(team.id)}
              title="Upload / ganti logo tim"
              style={{
                width: '24px', height: '24px', borderRadius: '6px', padding: 0,
                background: '#04140f', border: '1px solid #1b664f', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                overflow: 'hidden', flexShrink: 0
              }}
            >
              {team.logo ? (
                <img src={team.logo} alt={team.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <ImagePlus size={12} color="#34d399" />
              )}
            </button>

            {editingId === team.id ? (
              <div style={{ display: 'flex', gap: '4px', flex: 1, minWidth: 0 }}>
                <input
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit()}
                  autoFocus
                  style={{ flex: 1, minWidth: 0, background: '#04140f', color: '#fff', border: '1px solid #34d399', borderRadius: '4px', padding: '3px 6px', fontSize: '12px' }}
                />
                <button onClick={handleSaveEdit} style={{ background: '#34d399', border: 'none', borderRadius: '4px', padding: '3px 5px', color: '#041d15', cursor: 'pointer' }}><Check size={13} /></button>
                <button onClick={() => setEditingId(null)} style={{ background: '#1e293b', border: 'none', borderRadius: '4px', padding: '3px 5px', color: '#fff', cursor: 'pointer' }}><X size={13} /></button>
              </div>
            ) : (
              <>
                <span style={{ flex: 1, minWidth: 0, fontSize: '12px', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {team.name}
                </span>
                <div style={{ display: 'flex', gap: '2px', flexShrink: 0 }}>
                  <button onClick={() => { setEditingId(team.id); setEditingName(team.name); }} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '2px' }}><Edit2 size={12} /></button>
                  <button onClick={() => onDeleteTeam(team.id)} style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: '2px' }}><Trash2 size={12} /></button>
                </div>
              </>
            )}
          </div>
        ))}
        {teams.length === 0 && (
          <p style={{ fontSize: '12px', color: '#64748b', textAlign: 'center', margin: '12px 0' }}>
            Belum ada tim. Tambah di atas!
          </p>
        )}
      </div>

      {/* 2 TOMBOL GENERATE BAGAN */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
        <button
          onClick={onGenerate}
          className="font-display"
          style={{
            width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            background: '#34d399', color: '#041d15', fontWeight: 700, border: 'none',
            borderRadius: '10px', padding: '10px', cursor: 'pointer', fontSize: '16px',
            boxShadow: '0 0 18px rgba(52, 211, 153, 0.25)'
          }}
        >
          <Shuffle size={17} /> ACAK &amp; BUAT BAGAN
        </button>

        <button
          onClick={onGenerateBySeed}
          className="font-display"
          style={{
            width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            background: 'rgba(34, 211, 238, 0.14)', color: '#22d3ee', fontWeight: 700,
            border: '1px solid #22d3ee', borderRadius: '10px', padding: '9px',
            cursor: 'pointer', fontSize: '15px'
          }}
        >
          <ListOrdered size={17} /> BUAT SESUAI NOMOR
        </button>
      </div>
    </aside>
  );
}

const labelStyle = {
  display: 'block', fontSize: '11px', color: '#34d399', marginBottom: '4px',
  fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase'
};

const inputStyle = {
  width: '100%', padding: '9px 10px', borderRadius: '8px',
  background: '#04140f', color: '#f0fdf4', border: '1px solid #1b664f',
  fontFamily: 'inherit', fontSize: '12px'
};

const tabStyle = (active) => ({
  flex: 1, padding: '6px', borderRadius: '7px', fontSize: '11px', fontWeight: 600, cursor: 'pointer',
  background: active ? '#34d399' : '#04140f',
  color: active ? '#041d15' : '#94a3b8',
  border: `1px solid ${active ? '#34d399' : '#1b664f'}`
});

const primaryBtnSmall = {
  width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
  background: '#34d399', color: '#041d15', border: 'none', borderRadius: '8px',
  padding: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '12px'
};