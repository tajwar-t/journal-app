const BASE = '/api';

const headers = (auth = false) => {
  const h = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = localStorage.getItem('token');
    if (token) h['Authorization'] = `Bearer ${token}`;
  }
  return h;
};

export const api = {
  register: (data) =>
    fetch(`${BASE}/register`, { method: 'POST', headers: headers(), body: JSON.stringify(data) }).then(r => r.json()),

  login: (data) =>
    fetch(`${BASE}/login`, { method: 'POST', headers: headers(), body: JSON.stringify(data) }).then(r => r.json()),

  getJournals: () =>
    fetch(`${BASE}/journals`, { headers: headers(true) }).then(r => r.json()),

  createJournal: (data) =>
    fetch(`${BASE}/journals`, { method: 'POST', headers: headers(true), body: JSON.stringify(data) }).then(r => r.json()),

  updateJournal: (id, data) =>
    fetch(`${BASE}/journals/${id}`, { method: 'PUT', headers: headers(true), body: JSON.stringify(data) }).then(r => r.json()),

  deleteJournal: (id) =>
    fetch(`${BASE}/journals/${id}`, { method: 'DELETE', headers: headers(true) }).then(r => r.json()),
};
