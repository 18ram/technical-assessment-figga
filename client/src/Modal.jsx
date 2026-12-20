import { useEffect, useRef, useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { BLANK, STATUSES, PRIORITIES, TYPES } from './constants.js';

function Dialog({ title, subtitle, children, onClose, busy }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} className="dialog" onCancel={event => { event.preventDefault(); if (!busy) onClose(); }} aria-labelledby="dialog-title">
    <header className="dialog-header"><div><h2 id="dialog-title">{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button className="icon-btn" aria-label="Close dialog" disabled={busy} onClick={onClose}><X size={21}/></button></header>
    {children}
  </dialog>;
}

export function DrawingModal({ drawing, initialStatus, onClose, onSave }) {
  const [form,setForm] = useState(drawing ? Object.fromEntries(Object.keys(BLANK).map(key=>[key,drawing[key] ?? BLANK[key]])) : {...BLANK,status:initialStatus || BLANK.status});
  const [error,setError] = useState('');
  const [fields,setFields] = useState({});
  const [busy,setBusy] = useState(false);
  const change = (key,value) => {
    setForm(previous=>({...previous,[key]:value}));
    setFields(previous=>({...previous,[key]:undefined}));
  };
  const submit = async event => {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError(''); setFields({});
    try { await onSave(form); }
    catch (err) { setError(err.message); setFields(err.fields || {}); }
    finally { setBusy(false); }
  };
  const field = (key,label,options) => {
    const attr={id:'field-'+key,value:form[key],onChange:e=>change(key,e.target.value),disabled:busy,'aria-invalid':!!fields[key], 'aria-describedby':fields[key]?'error-'+key:undefined};
    return <div className={'field '+(options.full?'full':'')} key={key}>
      <label htmlFor={attr.id}>{label}{options.required && <span className="required"> *</span>}</label>
      {options.values ? <select {...attr}>{options.values.map(value=><option key={value}>{value}</option>)}</select> :
      options.textarea ? <textarea {...attr} maxLength={500} rows={3} placeholder="Add relevant drawing details..." /> :
      <input {...attr} required={options.required} maxLength={options.max} type={options.type || 'text'} placeholder={options.placeholder} autoFocus={key==='number'} />}
      {fields[key] && <small className="field-error" id={'error-'+key}>{fields[key]}</small>}
    </div>;
  };
  return <Dialog title={drawing?'Edit drawing':'New drawing'} subtitle={drawing?'Update assignment, status or drawing details.':'Add a drawing to your project tracker.'} onClose={onClose} busy={busy}>
    <form onSubmit={submit}>
      <div className="form-grid">
        {field('number','Drawing number',{required:true,max:30,placeholder:'e.g. SD-115'})}
        {field('type','Drawing type',{values:TYPES})}
        {field('title','Drawing title',{required:true,max:100,full:true,placeholder:'e.g. Beam connection detail'})}
        {field('project','Project',{required:true,max:80,full:true,placeholder:'e.g. Riverside Commercial'})}
        {field('status','Status',{values:STATUSES})}
        {field('priority','Priority',{values:PRIORITIES})}
        {field('assignee','Assigned to',{max:60,placeholder:'Team member'})}
        {field('dueDate','Due date',{type:'date'})}
        {field('notes','Notes',{textarea:true,full:true})}
        {error && <p className="error full" role="alert"><AlertTriangle size={16}/>{error}</p>}
      </div>
      <footer className="dialog-footer"><button type="button" className="secondary-btn" disabled={busy} onClick={onClose}>Cancel</button><button className="primary-btn" disabled={busy}>{busy?'Saving…':drawing?'Save changes':'Create drawing'}</button></footer>
    </form>
  </Dialog>;
}

export function DeleteModal({ drawing, onClose, onDelete }) {
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  async function remove(){
    setBusy(true);
    try { await onDelete(); } catch(err){setError(err.message);setBusy(false);}
  }
  return <Dialog title="Delete drawing?" onClose={onClose} busy={busy}>
    <div className="delete-body"><p><strong>{drawing.number} · {drawing.title}</strong> will be permanently removed. This action cannot be undone.</p>{error && <p className="error" role="alert">{error}</p>}</div>
    <footer className="dialog-footer"><button className="secondary-btn" disabled={busy} onClick={onClose}>Cancel</button><button className="danger-btn" disabled={busy} onClick={remove}>{busy?'Deleting…':'Delete drawing'}</button></footer>
  </Dialog>;
}
