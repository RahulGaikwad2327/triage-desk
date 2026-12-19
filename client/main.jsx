import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { requestIssues } from './api.js';
import './styles.css';

const statuses = ['Open', 'In progress', 'Resolved'];
const priorities = ['Low', 'Medium', 'High'];
const newIssue = { title: '', description: '', status: 'Open', priority: 'Medium' };

function App() {
  const [issues, setIssues] = useState([]);
  const [form, setForm] = useState(newIssue);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fields, setFields] = useState({});
  const [notice, setNotice] = useState('');
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [confirm, setConfirm] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError('');
    requestIssues({ signal: controller.signal })
      .then(setIssues)
      .catch((err) => { if (err.name !== 'AbortError') setLoadError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [refresh]);

  function change(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFields((prev) => ({ ...prev, [name]: undefined }));
  }

  function reset() {
    setForm(newIssue);
    setEditing(null);
    setFields({});
    setError('');
  }

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    setFields({});
    try {
      const saved = await requestIssues({ method: editing ? 'PUT' : 'POST', id: editing, body: form });
      setIssues((prev) => editing ? prev.map((row) => row.id === editing ? saved : row) : [saved, ...prev]);
      setNotice(editing ? 'Issue updated.' : 'Issue created.');
      reset();
    } catch (err) {
      setError(err.message);
      setFields(err.fields || {});
    } finally {
      setBusy(false);
    }
  }

  function edit(issue) {
    const { id, title, description, status, priority } = issue;
    setEditing(id);
    setForm({ title, description, status, priority });
    setFields({});
    setError('');
    document.getElementById('issue-title').focus();
  }

  async function remove() {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await requestIssues({ method: 'DELETE', id: confirm.id });
      setIssues((prev) => prev.filter((row) => row.id !== confirm.id));
      if (editing === confirm.id) reset();
      setNotice('Issue deleted.');
      setConfirm(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const term = search.trim().toLowerCase();
  const visible = issues.filter((row) => (filter === 'All' || row.status === filter)
    && (row.title.toLowerCase().includes(term) || row.description.toLowerCase().includes(term)));
  const ready = !loading && !loadError;
  const count = (status) => ready ? issues.filter((row) => row.status === status).length : '…';

  return <>
    <header><div className="bar"><span className="mark" aria-hidden="true">TD</span><strong>Triage Desk</strong><span className="label">LOCAL WORKSPACE</span></div></header>
    <main>
      <div className="intro"><p className="eyebrow">QA WORKSPACE</p><h1>Issue tracker</h1><p>Capture findings, set priorities, and track what’s been resolved.</p></div>
      <section className="metrics" aria-label="Issue counts">
        {statuses.map((status) => <article key={status}><span className={`dot ${status.split(' ')[0].toLowerCase()}`} />{status}<strong>{count(status)}</strong></article>)}
      </section>
      {notice && <p className="notice" role="status">{notice}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {loadError && <div className="error" role="alert">{loadError} <button type="button" onClick={() => setRefresh((n) => n + 1)}>Retry</button></div>}
      <div className="workspace">
        <form className="panel composer" onSubmit={save} aria-label={editing ? 'Edit issue' : 'New issue'}>
          <h2>{editing ? 'Edit issue' : 'New issue'}</h2>
          <p className="muted">Record what happened and how urgent it is.</p>
          <fieldset disabled={!ready || busy || !!confirm}>
            <label htmlFor="issue-title">Title</label>
            <input name="title" id="issue-title" value={form.title} onChange={change} minLength={3} maxLength={100} required placeholder="e.g. Search results show duplicates" aria-invalid={!!fields.title} aria-describedby={fields.title ? 'title-error' : undefined} />
            {fields.title && <small id="title-error">{fields.title}</small>}
            <label htmlFor="description">Description</label>
            <textarea name="description" id="description" value={form.description} onChange={change} minLength={3} maxLength={1000} required rows={5} placeholder="What did you expect? What happened instead?" aria-invalid={!!fields.description} aria-describedby={fields.description ? 'description-error' : undefined} />
            {fields.description && <small id="description-error">{fields.description}</small>}
            <div className="twocol">
              <div><label htmlFor="priority">Priority</label><select id="priority" name="priority" value={form.priority} onChange={change}>{priorities.map((p) => <option key={p}>{p}</option>)}</select></div>
              <div><label htmlFor="status">Status</label><select id="status" name="status" value={form.status} onChange={change}>{statuses.map((s) => <option key={s}>{s}</option>)}</select></div>
            </div>
            <div className="actions"><button className="primary" type="submit">{editing ? 'Save changes' : 'Create issue'}</button>{editing && <button type="button" onClick={reset}>Cancel edit</button>}</div>
          </fieldset>
        </form>
        <section className="panel board" aria-labelledby="board-heading">
          <div className="board-title"><h2 id="board-heading">Issue list</h2>{ready && <span>{visible.length} of {issues.length}</span>}</div>
          <div className="twocol filters">
            <label>Search<input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search issues" /></label>
            <div><label htmlFor="filter-status">Filter by status</label><select id="filter-status" value={filter} onChange={(e) => setFilter(e.target.value)}><option>All</option>{statuses.map((s) => <option key={s}>{s}</option>)}</select></div>
          </div>
          {loading && <p role="status" className="empty">Loading issues…</p>}
          {ready && !visible.length && <p className="empty">{issues.length ? 'No issues match your search and filter.' : 'No issues yet. Create one to get started.'}</p>}
          {ready && <ul className="issue-list">{visible.map((row) => <li key={row.id}>
            <div className="tags"><span className={'badge ' + row.status.split(' ')[0].toLowerCase()}>{row.status}</span><span className="badge priority">{row.priority} priority</span></div>
            <h3>{row.title}</h3><p>{row.description}</p>
            {confirm?.id === row.id
              ? <div className="actions" role="group" aria-label="Confirm issue deletion"><span>Delete this issue?</span><button type="button" className="danger" disabled={busy} onClick={remove}>Confirm delete</button><button type="button" disabled={busy} onClick={() => setConfirm(null)}>Keep issue</button></div>
              : <div className="actions"><button type="button" disabled={busy || !!confirm} onClick={() => edit(row)} aria-label={`Edit ${row.title}`}>Edit</button><button type="button" disabled={busy || !!confirm} onClick={() => setConfirm(row)} aria-label={`Delete ${row.title}`}>Delete</button></div>}
          </li>)}</ul>}
        </section>
      </div>
      <footer>Triage Desk · A small MERN issue tracker</footer>
    </main>
  </>;
}
createRoot(document.getElementById('root')).render(<App />);

