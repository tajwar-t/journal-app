import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../api';
import EntryModal from './EntryModal';

const MOOD_EMOJI = { happy: '😊', calm: '😌', neutral: '😐', sad: '😔', anxious: '😰', excited: '🤩' };

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function formatTime(d) {
  return new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

export default function Dashboard({ user, onLogout }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'new' | entry-object
  const [view, setView] = useState(null);   // entry to read
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await api.getJournals();
    setEntries(Array.isArray(data) ? data : []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (data) => {
    if (modal?.id) {
      await api.updateJournal(modal.id, data);
    } else {
      await api.createJournal(data);
    }
    setModal(null);
    load();
  };

  const handleDelete = async (id) => {
    await api.deleteJournal(id);
    setDeleteId(null);
    if (view?.id === id) setView(null);
    load();
  };

  const filtered = entries.filter(e =>
    e.title.toLowerCase().includes(search.toLowerCase()) ||
    e.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="brand">
            <span className="brand-icon">✦</span>
            <span>Memoir</span>
          </div>
          <button className="new-entry-btn" onClick={() => setModal('new')}>
            + New Entry
          </button>
          <div className="search-box">
            <span>🔍</span>
            <input
              placeholder="Search entries…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="entries-list">
          {loading ? (
            <div className="list-empty">Loading…</div>
          ) : filtered.length === 0 ? (
            <div className="list-empty">
              {search ? 'No results found' : 'No entries yet.\nStart writing!'}
            </div>
          ) : (
            filtered.map(e => (
              <div
                key={e.id}
                className={`entry-item ${view?.id === e.id ? 'active' : ''}`}
                onClick={() => setView(e)}
              >
                <div className="entry-item-top">
                  <span className="entry-mood">{MOOD_EMOJI[e.mood] || '😐'}</span>
                  <span className="entry-date">{formatDate(e.createdAt)}</span>
                </div>
                <div className="entry-title">{e.title}</div>
                <div className="entry-preview">{e.content.slice(0, 80)}…</div>
              </div>
            ))
          )}
        </div>

        <div className="sidebar-bottom">
          <div className="user-info">
            <div className="user-avatar">{user.name[0].toUpperCase()}</div>
            <div>
              <div className="user-name">{user.name}</div>
              <div className="user-email">{user.email}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={onLogout} title="Sign out">⏻</button>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">
        {view ? (
          <div className="entry-view">
            <div className="entry-view-header">
              <div>
                <div className="entry-view-meta">
                  <span>{MOOD_EMOJI[view.mood]} {view.mood}</span>
                  <span>·</span>
                  <span>{formatDate(view.createdAt)}</span>
                  <span>at {formatTime(view.createdAt)}</span>
                </div>
                <h1 className="entry-view-title">{view.title}</h1>
              </div>
              <div className="entry-view-actions">
                <button className="btn-secondary" onClick={() => setModal(view)}>Edit</button>
                <button className="btn-danger" onClick={() => setDeleteId(view.id)}>Delete</button>
              </div>
            </div>
            <div className="entry-view-body">{view.content}</div>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">✦</div>
            <h2>Your journal awaits</h2>
            <p>Select an entry to read, or start writing a new one.</p>
            <button className="btn-primary" onClick={() => setModal('new')}>Write your first entry</button>
          </div>
        )}
      </main>

      {/* Modals */}
      {modal && (
        <EntryModal
          entry={modal === 'new' ? null : modal}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}

      {deleteId && (
        <div className="modal-backdrop" onClick={() => setDeleteId(null)}>
          <div className="confirm-dialog" onClick={e => e.stopPropagation()}>
            <h3>Delete this entry?</h3>
            <p>This cannot be undone.</p>
            <div className="confirm-actions">
              <button className="btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn-danger" onClick={() => handleDelete(deleteId)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
