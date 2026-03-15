import React, { useState, useEffect } from 'react';

const MOODS = [
  { key: 'happy', emoji: '😊', label: 'Happy' },
  { key: 'calm', emoji: '😌', label: 'Calm' },
  { key: 'neutral', emoji: '😐', label: 'Neutral' },
  { key: 'sad', emoji: '😔', label: 'Sad' },
  { key: 'anxious', emoji: '😰', label: 'Anxious' },
  { key: 'excited', emoji: '🤩', label: 'Excited' },
];

export default function EntryModal({ entry, onSave, onClose }) {
  const [title, setTitle] = useState(entry?.title || '');
  const [content, setContent] = useState(entry?.content || '');
  const [mood, setMood] = useState(entry?.mood || 'neutral');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  const submit = async () => {
    if (!title.trim() || !content.trim()) { setError('Please fill in both fields.'); return; }
    setLoading(true);
    setError('');
    await onSave({ title: title.trim(), content: content.trim(), mood });
    setLoading(false);
  };

  return (
    <div className="modal-backdrop" onClick={(e) => e.target.classList.contains('modal-backdrop') && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{entry ? 'Edit Entry' : 'New Entry'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <div className="field">
            <label>Title</label>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Give this moment a name…" />
          </div>

          <div className="field">
            <label>How are you feeling?</label>
            <div className="mood-picker">
              {MOODS.map(m => (
                <button
                  key={m.key}
                  className={`mood-btn ${mood === m.key ? 'selected' : ''}`}
                  onClick={() => setMood(m.key)}
                  title={m.label}
                >
                  <span>{m.emoji}</span>
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label>Your thoughts</label>
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Write freely — this is your space…"
              rows={10}
            />
          </div>

          {error && <div className="auth-error">⚠ {error}</div>}
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={submit} disabled={loading}>
            {loading ? 'Saving…' : entry ? 'Update Entry' : 'Save Entry'}
          </button>
        </div>
      </div>
    </div>
  );
}
