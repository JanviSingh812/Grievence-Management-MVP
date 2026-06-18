const fs = require('fs');

const routeMap = {
  'Water Supply / Sewage': 'Jal Board',
  'Electricity': 'BSES',
  'Roads / Footpaths': 'PWD',
  'Garbage / Sanitation': 'MCD',
  'Encroachment': 'Revenue',
  'Law & Order': 'Delhi Police',
};

const districts = [
  'New Delhi', 'North', 'North West', 'West', 'South West', 
  'South', 'South East', 'Central', 'East', 'North East', 'Shahdara'
];

const statuses = ['New', 'Assigned', 'In Progress', 'Overdue', 'Resolved'];
const priorities = ['low', 'med', 'high'];

// 100 rows target
const targetCount = 100;
let queries = `-- Grievances Seed Data (${targetCount} rows)\n`;
queries += `INSERT INTO grievances (id, citizen_name, mobile, district, category, description, priority, status, assigned_department, created_at) VALUES\n`;

for(let i=0; i<targetCount; i++) {
  const id = `GR-${25000 + i}`;
  const citizen = `Citizen ${i}`;
  const mobile = `98000${Math.floor(10000 + Math.random()*90000)}`;
  const district = districts[i % districts.length]; // Perfect distribution across 11 districts
  
  const categories = Object.keys(routeMap);
  // Favor MCD and Jal Board to make realistic
  let category = categories[Math.floor(Math.random() * categories.length)];
  if (i < 30) category = 'Garbage / Sanitation';
  else if (i < 50) category = 'Water Supply / Sewage';
  
  const assigned_department = routeMap[category];
  const description = `Sample complaint for ${category} in ${district}`;
  
  // Status weighting: 60% Resolved, 10% Overdue, 15% In Progress, 10% Assigned, 5% New
  let status = 'Resolved';
  const r = Math.random();
  if (r < 0.1) status = 'Overdue';
  else if (r < 0.25) status = 'In Progress';
  else if (r < 0.35) status = 'Assigned';
  else if (r < 0.4) status = 'New';
  
  const priority = priorities[Math.floor(Math.random() * priorities.length)];
  
  // Date logic: if resolved, created maybe 2-10 days ago. If overdue, created 5+ days ago. If new, today.
  const now = new Date();
  let createdDate = new Date();
  if (status === 'Overdue') createdDate.setDate(now.getDate() - (5 + Math.floor(Math.random() * 5)));
  else if (status === 'New') createdDate.setHours(now.getHours() - Math.floor(Math.random() * 5));
  else if (status === 'Resolved') {
    // 10 of the resolved ones should be resolved "today" (created today or yesterday)
    if (i % 6 === 0) createdDate.setHours(now.getHours() - 12);
    else createdDate.setDate(now.getDate() - (2 + Math.floor(Math.random() * 5)));
  } else {
    createdDate.setDate(now.getDate() - (1 + Math.floor(Math.random() * 2)));
  }
  
  const isLast = i === targetCount - 1;
  queries += `('${id}', '${citizen}', '${mobile}', '${district}', '${category}', '${description}', '${priority}', '${status}', '${assigned_department}', '${createdDate.toISOString()}')`;
  queries += isLast ? `;\n` : `,\n`;
}

fs.writeFileSync('../database/seed.sql', queries);
console.log('Generated database/seed.sql with 100 rows');
