import { useEffect, useMemo, useState } from 'react';
import { LayoutDashboard, ListTodo, FileStack, CalendarClock, CheckCircle2, CircleDot, Search, Plus, Menu, List, Columns3, ChevronDown, Pencil, Trash2, FileText, X, ArrowUpRight, RefreshCw, AlertCircle, Circle, Clock3, Eye, FileCheck2, PanelLeftClose } from 'lucide-react';
import { api } from './api.js';
import { BLANK, STATUSES, PRIORITIES, slug, overdue, displayDate, initials } from './constants.js';
import { DrawingModal, DeleteModal } from './Modal.jsx';

const STATUS_ICONS = {'To do':Circle,'In progress':Clock3,'In review':Eye,'Issued':CheckCircle2};
function Status({ value }) {
  const Icon = STATUS_ICONS[value];
  return <span className={'status-badge '+slug(value)}><Icon size={13}/>{value}</span>;
}
function Priority({ value }) { return <span className={'priority '+slug(value)}><span/>{value}</span>; }
function Avatar({ name }) { return <span className={'avatar avatar-'+((name?.charCodeAt(0)||0)%4)} title={name || 'Unassigned'}>{initials(name)}</span>; }
function DateText({drawing}) {return <span className={overdue(drawing)?'due overdue':'due'}>{overdue(drawing)&&<AlertCircle size={13}/>} {displayDate(drawing.dueDate)}</span>;}
function Actions({ drawing,onEdit,onDelete }) {
  return <div className="row-actions"><button className="icon-btn" aria-label={'Edit '+drawing.number} title="Edit drawing" onClick={()=>onEdit(drawing)}><Pencil size={15}/></button><button className="icon-btn delete-icon" aria-label={'Delete '+drawing.number} title="Delete drawing" onClick={()=>onDelete(drawing)}><Trash2 size={15}/></button></div>;
}
function Metric({ title, count, sub, icon:Icon, tone, onClick, active }) {
  return <button className={'metric '+(active?'selected':'')} onClick={onClick}><div className="metric-top"><span className={'metric-icon '+tone}><Icon size={19}/></span><ArrowUpRight size={16} className="metric-arrow"/></div><div className="metric-label">{title}</div><div className="metric-count">{count}</div><div className="metric-sub">{sub}</div></button>;
}

export default function App(){
  const [drawings,setDrawings]=useState([]);
  const [loading,setLoading]=useState(true),[error,setError]=useState('');
  const [view,setView]=useState('list'),[scope,setScope]=useState('all');
  const [query,setQuery]=useState(''),[status,setStatus]=useState('All statuses'),[priority,setPriority]=useState('All priorities'),[project,setProject]=useState('All projects');
  const [modal,setModal]=useState(null),[deleting,setDeleting]=useState(null),[toast,setToast]=useState(''),[menu,setMenu]=useState(false);
  async function load(){
    setLoading(true);setError('');
    try{setDrawings(await api.list());}catch(err){setError(err.message);}finally{setLoading(false);}
  }
  useEffect(()=>{load();},[]);
  useEffect(()=>{if (!toast) return;const id=setTimeout(()=>setToast(''),3500);return ()=>clearTimeout(id);},[toast]);
  const projects=useMemo(()=>[...new Set(drawings.map(d=>d.project))].sort(),[drawings]);
  const counts=useMemo(()=>({
    total:drawings.length,active:drawings.filter(d=>d.status==='In progress'||d.status==='In review').length,
    issued:drawings.filter(d=>d.status==='Issued').length,overdue:drawings.filter(overdue).length
  }),[drawings]);
  const filtered=useMemo(()=>drawings.filter(d=>{
    const searchable=[d.number,d.title,d.project,d.assignee,d.type].join(' ').toLowerCase();
    return searchable.includes(query.trim().toLowerCase()) &&
      (scope==='all'||(scope==='active'&&['In progress','In review'].includes(d.status))||(scope==='issued'&&d.status==='Issued')||(scope==='overdue'&&overdue(d))) &&
      (status==='All statuses'||d.status===status) && (priority==='All priorities'||d.priority===priority) && (project==='All projects'||d.project===project);
  }),[drawings,query,scope,status,priority,project]);
  function selectScope(value){setScope(value);setStatus('All statuses');setPriority('All priorities');setProject('All projects');setQuery('');setMenu(false);}
  const edit=drawing=>setModal({drawing});
  const remove=drawing=>setDeleting(drawing);
  async function save(form){
    const current=modal.drawing;
    const result=current?await api.update(current._id,form):await api.create(form);
    setDrawings(prev=>current?prev.map(d=>d._id===result._id?result:d):[result,...prev]);
    if(!current)selectScope('all');
    setModal(null);setToast(current?'Drawing updated.':'Drawing created.');
  }
  async function confirmDelete(){
    await api.delete(deleting._id);
    setDrawings(previous=>previous.filter(d=>d._id!==deleting._id));
    setDeleting(null);setToast('Drawing deleted.');
  }
  const headings={all:'All drawings',active:'Active drawings',issued:'Issued drawings',overdue:'Overdue drawings'};
  const navigation=[['all','All drawings',FileStack],['active','Active work',CircleDot],['issued','Issued',FileCheck2],['overdue','Overdue',CalendarClock]];
  return <div className="app">
    {menu&&<button className="mobile-overlay" aria-label="Close navigation" onClick={()=>setMenu(false)}/>}
    <aside className={'sidebar '+(menu?'open':'')}>
      <div className="brand"><span className="brand-symbol"><FileStack size={24}/></span><div><strong>Drawing<span>Desk</span></strong><small>Engineering workspace</small></div><button className="icon-btn mobile-close" onClick={()=>setMenu(false)} aria-label="Close navigation"><PanelLeftClose size={20}/></button></div>
      <div className="nav-caption">WORKSPACE</div>
      <button className="nav-item nav-overview" onClick={()=>selectScope('all')}><LayoutDashboard size={18}/> Overview</button>
      <div className="nav-caption drawings-caption">DRAWINGS</div>
      {navigation.map(([value,label,Icon])=><button key={value} className={'nav-item '+(scope===value?'active':'')} onClick={()=>selectScope(value)}><Icon size={18}/><span>{label}</span>{value==='overdue'&&counts.overdue>0&&<span className="nav-count">{counts.overdue}</span>}</button>)}
      <div className="sidebar-bottom"><div className="workspace-avatar">DD</div><div><strong>Drawing workspace</strong><small>Local project tracker</small></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="breadcrumb"><button className="icon-btn mobile-menu" onClick={()=>setMenu(true)} aria-label="Open navigation"><Menu size={22}/></button><span>Workspace</span><ChevronDown className="crumb-chevron" size={14}/><strong>Drawings</strong></div><div className="top-right"><span className={'connection '+(error?'offline':'')}><span/>{loading?'Connecting':error?'Connection error':'Connected'}</span><button className="icon-btn refresh" aria-label="Refresh drawings" title="Refresh drawings" onClick={load} disabled={loading}><RefreshCw size={17}/></button></div></header>
      <div className="content">
        <section className="page-heading"><div><div className="eyebrow"><FileText size={15}/> DRAWING REGISTER</div><h1>Drawing dashboard</h1><p>Track, assign and manage your drawings from start to finish.</p></div><button className="primary-btn create-btn" onClick={()=>setModal({})} disabled={loading||!!error}><Plus size={20}/> New drawing</button></section>
        <div className="metrics">
          <Metric title="Total drawings" count={loading?'—':counts.total} sub="Across all projects" icon={FileStack} tone="indigo" onClick={()=>selectScope('all')} active={scope==='all'}/>
          <Metric title="Active work" count={loading?'—':counts.active} sub="In progress or review" icon={ListTodo} tone="blue" onClick={()=>selectScope('active')} active={scope==='active'}/>
          <Metric title="Issued drawings" count={loading?'—':counts.issued} sub={counts.total?`${Math.round(counts.issued/counts.total*100)}% of total drawings`:'Ready for delivery'} icon={CheckCircle2} tone="green" onClick={()=>selectScope('issued')} active={scope==='issued'}/>
          <Metric title="Overdue" count={loading?'—':counts.overdue} sub="Requires attention" icon={CalendarClock} tone="orange" onClick={()=>selectScope('overdue')} active={scope==='overdue'}/>
        </div>
        <section className="register">
          <div className="register-heading"><div className="register-title"><h2>{headings[scope]}</h2><span className="count-tag">{filtered.length}</span></div><div className="view-toggle" aria-label="Display mode"><button className={view==='list'?'current':''} aria-pressed={view==='list'} onClick={()=>setView('list')}><List size={17}/> List</button><button className={view==='board'?'current':''} aria-pressed={view==='board'} onClick={()=>setView('board')}><Columns3 size={17}/> Board</button></div></div>
          <div className="toolbar"><div className="search"><Search size={17}/><input placeholder="Search drawings..." aria-label="Search drawings" value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button className="icon-btn" aria-label="Clear search" onClick={()=>setQuery('')}><X size={15}/></button>}</div>
            <select aria-label="Filter by status" value={status} onChange={e=>setStatus(e.target.value)}>{['All statuses',...STATUSES].map(s=><option key={s}>{s}</option>)}</select>
            <select aria-label="Filter by priority" value={priority} onChange={e=>setPriority(e.target.value)}>{['All priorities',...PRIORITIES].map(p=><option key={p}>{p}</option>)}</select>
            <select aria-label="Filter by project" value={project} onChange={e=>setProject(e.target.value)}>{['All projects',...projects].map(p=><option key={p}>{p}</option>)}</select>
            {(query||status!=='All statuses'||priority!=='All priorities'||project!=='All projects')&&<button className="text-btn" onClick={()=>selectScope(scope)}>Clear filters</button>}
          </div>
          {loading?<div className="empty"><RefreshCw className="spin" size={28}/><h3>Loading drawings…</h3></div>:error?<div className="empty"><AlertCircle size={32}/><h3>Unable to load drawings</h3><p role="alert">{error}</p><button className="secondary-btn" onClick={load}>Try again</button></div>:!filtered.length?<div className="empty"><FileStack size={36}/><h3>{drawings.length?'No matching drawings':'Your drawing register is empty'}</h3><p>{drawings.length?'Try changing your filters or search.':'Create your first drawing to get started.'}</p><button className="secondary-btn" onClick={()=>drawings.length?selectScope('all'):setModal({})}>{drawings.length?'Show all drawings':'Create drawing'}</button></div>:view==='list'?
          <div className="table-wrap"><table><thead><tr><th>Drawing / Title</th><th>Project</th><th>Status</th><th>Priority</th><th>Assigned to</th><th>Due date</th><th className="action-header">Actions</th></tr></thead><tbody>{filtered.map(d=><tr key={d._id}><td><div className="drawing-cell"><span className={'file-icon '+slug(d.type)}><FileText size={17}/></span><div><button className="drawing-title" onClick={()=>edit(d)}>{d.title}</button><div className="drawing-meta">{d.number} <span>·</span> {d.type}</div></div></div></td><td className="project-cell">{d.project}</td><td><Status value={d.status}/></td><td><Priority value={d.priority}/></td><td><div className="assignee"><Avatar name={d.assignee}/><span>{d.assignee||'Unassigned'}</span></div></td><td><DateText drawing={d}/></td><td><Actions drawing={d} onEdit={edit} onDelete={remove}/></td></tr>)}</tbody></table></div>:
          <div className="board">{STATUSES.map(s=><section className="board-column" key={s}><div className="column-heading"><Status value={s}/><span>{filtered.filter(d=>d.status===s).length}</span>{scope==='all'&&<button className="icon-btn" aria-label={'New '+s+' drawing'} onClick={()=>setModal({initialStatus:s})}><Plus size={17}/></button>}</div>
            {filtered.filter(d=>d.status===s).map(d=><article key={d._id} className="board-card"><div className="board-card-top"><span className="drawing-meta">{d.number}</span><Priority value={d.priority}/></div><button className="drawing-title" onClick={()=>edit(d)}>{d.title}</button><p>{d.project}</p><div className="board-card-footer"><Avatar name={d.assignee}/><DateText drawing={d}/></div><Actions drawing={d} onEdit={edit} onDelete={remove}/></article>)}
            {!filtered.some(d=>d.status===s)&&<p className="column-empty">No drawings</p>}</section>)}</div>}
          <footer className="register-footer">Showing {filtered.length} of {drawings.length} drawings <span>DrawingDesk · Engineering drawing tracker</span></footer>
        </section>
      </div>
    </main>
    {modal&&<DrawingModal drawing={modal.drawing} initialStatus={modal.initialStatus} onClose={()=>setModal(null)} onSave={save}/>}
    {deleting&&<DeleteModal drawing={deleting} onClose={()=>setDeleting(null)} onDelete={confirmDelete}/>}
    {toast&&<div className="toast" role="status"><CheckCircle2 size={20}/>{toast}<button className="icon-btn" onClick={()=>setToast('')} aria-label="Dismiss notification"><X size={17}/></button></div>}
  </div>;
}
