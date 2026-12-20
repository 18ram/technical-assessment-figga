import { useCallback, useEffect, useState } from 'react';

const STATUSES = ['Draft', 'In Progress', 'In Review', 'Approved'];
const TYPES = ['Architectural', 'Structural', 'Mechanical', 'Electrical', 'Civil', 'Other'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
const EMPTY_FORM = {
  drawingNumber: '',
  title: '',
  project: '',
  type: 'Architectural',
  revision: 'A',
  assignee: '',
  priority: 'Medium',
  status: 'Draft',
  dueDate: '',
  notes: ''
};

function Icon({ name, size = 18 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
    folder: <><path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Z" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    board: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16M15 4v16" /></>,
    list: <><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    edit: <><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" /></>,
    trash: <><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

const formatDate = (date) => new Date(`${String(date).slice(0, 10)}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const isOverdue = (drawing) => drawing.status !== 'Approved' && new Date(`${String(drawing.dueDate).slice(0, 10)}T00:00:00`) < new Date(new Date().setHours(0, 0, 0, 0));

export default function App() {
  const [drawings, setDrawings] = useState([]);
  const [stats, setStats] = useState({ total: 0, inProgress: 0, inReview: 0, approved: 0, overdue: 0 });
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All status');
  const [typeFilter, setTypeFilter] = useState('All types');
  const [priorityFilter, setPriorityFilter] = useState('All priorities');
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [view, setView] = useState('list');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [menuFor, setMenuFor] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setError('');
      const params = new URLSearchParams();
      if (query.trim()) params.set('search', query.trim());
      if (statusFilter !== 'All status') params.set('status', statusFilter);
      if (typeFilter !== 'All types') params.set('type', typeFilter);
      if (priorityFilter !== 'All priorities') params.set('priority', priorityFilter);
      if (overdueOnly) params.set('overdue', 'true');
      const [drawingResponse, statsResponse] = await Promise.all([
        fetch(`/api/drawings?${params}`),
        fetch('/api/drawings/stats')
      ]);
      if (!drawingResponse.ok || !statsResponse.ok) throw new Error('The drawing service is unavailable. Check your API and database connection.');
      setDrawings(await drawingResponse.json());
      setStats(await statsResponse.json());
    } catch (loadError) {
      setError(loadError.message);
    }
  }, [query, statusFilter, typeFilter, priorityFilter, overdueOnly]);

  useEffect(() => {
    const timer = window.setTimeout(loadData, 160);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  const projects = stats.projects ?? 0;

  function openCreate() {
    setForm({ ...EMPTY_FORM, dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10) });
    setModal({ mode: 'create' });
  }

  function openEdit(drawing) {
    setForm({ ...drawing, dueDate: String(drawing.dueDate).slice(0, 10) });
    setModal({ mode: 'edit', drawing });
    setMenuFor(null);
  }

  async function saveDrawing(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch(modal.mode === 'edit' ? `/api/drawings/${modal.drawing._id}` : '/api/drawings', {
        method: modal.mode === 'edit' ? 'PATCH' : 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(form)
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Unable to save drawing');
      setModal(null);
      await loadData();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteDrawing(drawing) {
    if (!window.confirm(`Delete ${drawing.drawingNumber}? This cannot be undone.`)) return;
    try {
      const response = await fetch(`/api/drawings/${drawing._id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Unable to delete drawing');
      setMenuFor(null);
      await loadData();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  const metricCards = [
    { title: 'Total drawings', value: stats.total, detail: `${projects} active projects`, icon: 'layers', tone: 'blue' },
    { title: 'In progress', value: stats.inProgress, detail: 'Across all projects', icon: 'clock', tone: 'violet' },
    { title: 'In review', value: stats.inReview, detail: 'Awaiting approval', icon: 'calendar', tone: 'amber' },
    { title: 'Overdue', value: stats.overdue, detail: 'Needs your attention', icon: 'bell', tone: 'rose' }
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="DrawingDesk home">
          <span className="brand-mark"><span /><span /><span /></span>
          <span className="brand-copy"><strong>drawingdesk</strong><small>ENGINEERING WORKSPACE</small></span>
        </a>
        <div className="workspace-switch"><span className="workspace-icon">H</span><span><strong>Horizon Engineering</strong><small>Workspace</small></span><Icon name="chevron" size={15} /></div>
        <span className="nav-heading">WORKSPACE</span>
        <nav className="nav-links" aria-label="Main navigation">
          <a className="nav-link active" href="#overview"><Icon name="grid" />Overview</a>
          <a className="nav-link" href="#drawings"><Icon name="layers" />All drawings <span className="nav-count">{stats.total}</span></a>
          <button className={`nav-link ${overdueOnly ? 'selected' : ''}`} onClick={() => setOverdueOnly(!overdueOnly)}><Icon name="clock" />Overdue <span className="nav-count alert-count">{stats.overdue}</span></button>
          <a className="nav-link" href="#drawings"><Icon name="folder" />Projects</a>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><span className="help-icon">?</span><strong>Need a hand?</strong><p>Get help with your workspace and drawings.</p><button onClick={() => window.alert('Contact your DrawingDesk workspace administrator for help.')}>Visit help center <Icon name="arrow" size={14} /></button></div>
          <div className="profile"><div className="avatar">JD</div><span><strong>Jordan Davis</strong><small>Project manager</small></span><Icon name="more" size={18} /></div>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar"><div className="breadcrumb">Workspace <Icon name="chevron" size={14} /><strong>Overview</strong></div><div className="topbar-actions"><span className="today-label"><Icon name="calendar" size={16} />{new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span><button className="icon-button notification" aria-label="Notifications"><Icon name="bell" /></button><div className="avatar avatar-small">JD</div></div></header>
        <section className="page-heading"><div><div className="eyebrow">{new Date().toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase()}, PROJECT OVERVIEW</div><h1>Good morning, Jordan <span>✦</span></h1><p>Here’s what’s happening across your engineering drawings.</p></div><button className="primary-button" onClick={openCreate}><Icon name="plus" size={18} />New drawing</button></section>

        {error && <div className="error-banner" role="alert">{error}<button onClick={() => setError('')} aria-label="Dismiss error"><Icon name="close" size={16} /></button></div>}

        <section className="metrics-grid" aria-label="Drawing statistics">
          {metricCards.map((card) => <article className="metric-card" key={card.title}><div className={`metric-icon ${card.tone}`}><Icon name={card.icon} size={19} /></div><div className="metric-label">{card.title}</div><div className="metric-value">{card.value}</div><div className={`metric-detail ${card.tone === 'rose' ? 'danger-text' : ''}`}>{card.title === 'Overdue' && stats.overdue ? <span className="tiny-dot" /> : null}{card.detail}</div></article>)}
        </section>

        <section className="drawing-panel" id="drawings">
          <div className="panel-heading"><div><h2>Drawing register</h2><p>Keep track of every drawing in your workspace.</p></div><div className="view-switch" role="group" aria-label="Drawing view"><button className={view === 'list' ? 'current' : ''} onClick={() => setView('list')} aria-label="List view"><Icon name="list" size={17} /></button><button className={view === 'board' ? 'current' : ''} onClick={() => setView('board')} aria-label="Kanban board view"><Icon name="board" size={17} /></button></div></div>
          <div className="toolbar"><label className="search-field"><Icon name="search" size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search drawings..." aria-label="Search drawings" /><kbd>⌘ K</kbd></label><div className="filters">
            <select aria-label="Filter by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All status</option>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select>
            <select aria-label="Filter by type" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}><option>All types</option>{TYPES.map((type) => <option key={type}>{type}</option>)}</select>
            <select aria-label="Filter by priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}><option>All priorities</option>{PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}</select>
          </div></div>

          {view === 'list' ? <div className="table-scroll"><table><thead><tr><th>DRAWING</th><th>PROJECT</th><th>TYPE</th><th>REV.</th><th>ASSIGNEE</th><th>PRIORITY</th><th>STATUS</th><th>DUE DATE</th><th /></tr></thead><tbody>
            {drawings.map((drawing) => <tr key={drawing._id}><td><div className="drawing-cell"><span className="drawing-icon"><Icon name="layers" size={17} /></span><span><strong>{drawing.drawingNumber}</strong><small>{drawing.title}</small></span></div></td><td><span className="project-cell"><span className="project-dot" />{drawing.project}</span></td><td>{drawing.type}</td><td><span className="revision-chip">{drawing.revision}</span></td><td><span className="assignee-cell"><span className="assignee-avatar">{drawing.assignee.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span>{drawing.assignee}</span></td><td><span className={`priority ${drawing.priority.toLowerCase()}`}><i />{drawing.priority}</span></td><td><span className={`status ${drawing.status.toLowerCase().replaceAll(' ', '-')}`}><i />{drawing.status}</span></td><td><span className={isOverdue(drawing) ? 'overdue-date' : ''}>{formatDate(drawing.dueDate)}</span></td><td className="row-action"><button className="icon-button" aria-label={`Actions for ${drawing.drawingNumber}`} onClick={() => setMenuFor(menuFor === drawing._id ? null : drawing._id)}><Icon name="more" /></button>{menuFor === drawing._id && <div className="action-menu"><button onClick={() => openEdit(drawing)}><Icon name="edit" size={15} />Edit drawing</button><button className="delete-action" onClick={() => deleteDrawing(drawing)}><Icon name="trash" size={15} />Delete drawing</button></div>}</td></tr>)}
            {drawings.length === 0 && <tr><td className="empty-row" colSpan="9">{error ? 'Connect to the API to load drawings.' : 'No drawings match your filters. Add a drawing to get started.'}</td></tr>}
          </tbody></table></div> : <div className="kanban-board">{STATUSES.map((status) => <div className="kanban-column" key={status}><div className="kanban-title"><span className={`status ${status.toLowerCase().replaceAll(' ', '-')}`}><i />{status}</span><span>{drawings.filter((drawing) => drawing.status === status).length}</span></div>{drawings.filter((drawing) => drawing.status === status).map((drawing) => <article className="kanban-card" key={drawing._id}><span className="kanban-number">{drawing.drawingNumber}</span><strong>{drawing.title}</strong><small>{drawing.project}</small><div className="kanban-card-footer"><span className={`priority ${drawing.priority.toLowerCase()}`}><i />{drawing.priority}</span><span className="assignee-avatar">{drawing.assignee.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span></div><button className="kanban-edit" onClick={() => openEdit(drawing)} aria-label={`Edit ${drawing.drawingNumber}`}><Icon name="edit" size={14} /></button></article>)}</div>)}</div>}
          <div className="table-footer"><span>Showing <strong>{drawings.length}</strong> of <strong>{stats.total}</strong> drawings</span><span className="footer-updated"><span className="live-dot" />Synced with your workspace</span></div>
        </section>
        <footer className="page-footer"><span>© {new Date().getFullYear()} DrawingDesk</span><span>Made for teams that build <span className="footer-heart">♥</span></span><a href="mailto:support@drawingdesk.example">Support</a></footer>
      </main>

      {modal && <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setModal(null)}><section className="drawing-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header><div><h2 id="modal-title">{modal.mode === 'edit' ? 'Edit drawing' : 'Create a drawing'}</h2><p>Keep your project documentation up to date.</p></div><button className="icon-button" onClick={() => setModal(null)} aria-label="Close dialog"><Icon name="close" /></button></header><form onSubmit={saveDrawing}><div className="form-grid">
        <label>Drawing number<input required maxLength="64" value={form.drawingNumber} onChange={(event) => setForm({ ...form, drawingNumber: event.target.value })} placeholder="e.g. ARC-2041" /></label>
        <label>Title<input required maxLength="150" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Drawing title" /></label>
        <label>Project<input required maxLength="100" value={form.project} onChange={(event) => setForm({ ...form, project: event.target.value })} placeholder="Project name" /></label>
        <label>Type<select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>{TYPES.map((type) => <option key={type}>{type}</option>)}</select></label>
        <label>Revision<input required maxLength="16" value={form.revision} onChange={(event) => setForm({ ...form, revision: event.target.value })} /></label>
        <label>Assignee<input required maxLength="100" value={form.assignee} onChange={(event) => setForm({ ...form, assignee: event.target.value })} placeholder="Team member" /></label>
        <label>Priority<select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}>{PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}</select></label>
        <label>Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></label>
        <label>Due date<input required type="date" value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} /></label>
        <label className="wide-field">Notes<textarea rows="3" maxLength="2000" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="Add context or coordination notes..." /></label>
      </div><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModal(null)}>Cancel</button><button type="submit" className="primary-button" disabled={saving}>{saving ? 'Saving…' : modal.mode === 'edit' ? 'Save changes' : 'Create drawing'}</button></div></form></section></div>}
    </div>
  );
}
