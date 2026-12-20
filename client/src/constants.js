export const STATUSES = ['To do', 'In progress', 'In review', 'Issued'];
export const PRIORITIES = ['Low', 'Medium', 'High'];
export const TYPES = ['Shop drawing', 'Erection drawing', 'Modeling', 'Other'];
export const BLANK = { number:'', title:'', project:'', type:'Shop drawing', status:'To do', priority:'Medium', assignee:'', dueDate:'', notes:'' };
export const slug = text => text.toLowerCase().replaceAll(' ', '-');
export function today() {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
export function overdue(d) { return d.status !== 'Issued' && Boolean(d.dueDate) && d.dueDate < today(); }
export function displayDate(date) {
  if (!date) return 'No due date';
  return new Date(date+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
}
export const initials = name => name ? name.trim().split(/\s+/).slice(0,2).map(part=>part[0].toUpperCase()).join('') : '—';
