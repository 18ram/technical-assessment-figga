function dayOffset(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}

export const samples = [
  { number:'SD-104', title:'Level 2 beam connections', project:'Riverside Commercial', type:'Shop drawing', status:'In progress', priority:'High', assignee:'Maya Rao', dueDate:dayOffset(1), notes:'Verify connection details against latest structural revisions.' },
  { number:'ED-021', title:'Grid A–D erection plan', project:'Riverside Commercial', type:'Erection drawing', status:'In review', priority:'Medium', assignee:'Arjun Patel', dueDate:dayOffset(3), notes:'Ready for checker comments.' },
  { number:'SD-108', title:'Base plate & anchor details', project:'Northpoint Warehouse', type:'Shop drawing', status:'To do', priority:'High', assignee:'Neha Shah', dueDate:dayOffset(-2) },
  { number:'MD-007', title:'Staircase model coordination', project:'Harbour Residence', type:'Modeling', status:'In progress', priority:'Medium', assignee:'Vik Singh', dueDate:dayOffset(5) },
  { number:'SD-096', title:'Column assembly drawings', project:'Northpoint Warehouse', type:'Shop drawing', status:'Issued', priority:'Low', assignee:'Maya Rao', dueDate:dayOffset(-4) },
  { number:'ED-024', title:'Roof framing layout', project:'Riverside Commercial', type:'Erection drawing', status:'To do', priority:'Medium', assignee:'Arjun Patel', dueDate:dayOffset(7) },
  { number:'SD-099', title:'Handrail fabrication details', project:'Harbour Residence', type:'Shop drawing', status:'Issued', priority:'Low', assignee:'Neha Shah', dueDate:dayOffset(-1) },
  { number:'SD-112', title:'Bracing assembly details', project:'Northpoint Warehouse', type:'Shop drawing', status:'In review', priority:'High', assignee:'Vik Singh', dueDate:dayOffset(0) },
];
