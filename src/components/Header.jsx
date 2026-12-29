import React, { useState, useRef } from 'react';
import { Trophy, RotateCcw, Download, Edit3, Check, Upload } from 'lucide-react';
import { compressImage } from '../utils/imageHelper';

export default function Header({ title, logo, onTitleChange, onLogoChange, onReset, onExport }) {
  const [editing, setEditing] = useState(false);
  const [tempTitle, setTempTitle] = useState(title);
  const fileInputRef = useRef(null);

  const saveTitle = () => {
    if (tempTitle.trim()) onTitleChange(tempTitle.trim());
    setEditing(false);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file, 320, 0.9);
      onLogoChange(compressed);
    } catch {
      alert('Gagal memproses gambar logo turnamen.');
    }
    e.target.value = '';
  };

  return (
    <header style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '20px',
      padding: '12px 20px',
      background: 'rgba(5, 22, 17, 0.88)',
      border: '1px solid #134636',
      borderRadius: '14px',
      backdropFilter: 'blur(8px)',
      flexWrap: 'wrap',
      gap: '12px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        <div
          onClick={() => fileInputRef.current?.click()}
          title="Klik untuk upload/ganti logo turnamen"
          style={{
            height: '54px',
            minWidth: '54px',
            maxWidth: '150px',
            padding: logo ? '4px 8px' : '0',
            borderRadius: '10px',
            background: 'rgba(52, 211, 153, 0.08)',
            border: '1px solid #34d399',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            overflow: 'hidden',
            position: 'relative',
            flexShrink: 0
          }}
        >
          {logo ? (
            <img
              src={logo}
              alt="Logo Turnamen"
              style={{
                width: 'auto',
                height: '100%',
                maxWidth: '100%',
                objectFit: 'contain',
                display: 'block'
              }}
            />
          ) : (
            <Trophy size={24} color="#34d399" />
          )}
          <div style={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            background: 'rgba(4, 20, 15, 0.85)',
            padding: '2px',
            borderTopLeftRadius: '4px',
            display: 'flex'
          }}>
            <Upload size={10} color="#34d399" />
          </div>
        </div>

        <div>
          {editing ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input
                value={tempTitle}
                onChange={(e) => setTempTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && saveTitle()}
                autoFocus
                style={{
                  background: '#04140f',
                  color: '#f0fdf4',
                  border: '1px solid #34d399',
                  borderRadius: '6px',
                  padding: '4px 8px',
                  fontSize: '18px',
                  fontFamily: 'var(--font-display)',
                  textTransform: 'uppercase'
                }}
              />
              <button onClick={saveTitle} style={{ background: '#34d399', border: 'none', borderRadius: '6px', padding: '5px', cursor: 'pointer', color: '#041d15' }}>
                <Check size={16} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }} onClick={() => { setTempTitle(title); setEditing(true); }}>
              <h1 style={{ margin: 0, fontSize: '24px', color: '#f0fdf4', lineHeight: 1.1 }}>
                {title}
              </h1>
              <Edit3 size={14} color="#34d399" title="Klik untuk ubah nama turnamen" />
            </div>
          )}
          <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#94a3b8', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            Esports HUD • Auto Bracket, CRUD, Logo &amp; Kocok Ulang
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          onClick={onExport}
          style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            background: '#08231b', color: '#34d399', border: '1px solid #1b664f',
            padding: '9px 14px', borderRadius: '10px', cursor: 'pointer', fontWeight: 600, fontSize: '12px'
          }}
        >
          <Download size={15} /> Backup JSON
        </button>
        <button
          onClick={onReset}
          style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            background: '#08231b', color: '#f0fdf4', border: '1px solid #1b664f',
            padding: '9px 14px', borderRadius: '10px', cursor: 'pointer', fontWeight: 600, fontSize: '12px'
          }}
        >
          <RotateCcw size={15} color="#f87171" /> Reset Bagan
        </button>
      </div>
    </header>
  );
}