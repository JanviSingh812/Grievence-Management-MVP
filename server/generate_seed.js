const fs = require('fs');

// Realistic Indian names for Delhi citizens
const firstNames = [
  'Rajesh', 'Priya', 'Amit', 'Sunita', 'Vikram', 'Anjali', 'Suresh', 'Neha', 'Ramesh', 'Kavita',
  'Deepak', 'Pooja', 'Arun', 'Meena', 'Sanjay', 'Ritu', 'Mohit', 'Seema', 'Rakesh', 'Anita',
  'Manoj', 'Sapna', 'Vinod', 'Rekha', 'Ashok', 'Geeta', 'Pankaj', 'Shweta', 'Naveen', 'Madhu',
  'Harish', 'Kiran', 'Dinesh', 'Nisha', 'Gaurav', 'Jyoti', 'Rohit', 'Divya', 'Alok', 'Swati',
  'Vivek', 'Pallavi', 'Nitin', 'Archana', 'Mukesh', 'Bhavna', 'Ajay', 'Komal', 'Ravi', 'Suman'
];
const lastNames = [
  'Kumar', 'Sharma', 'Verma', 'Singh', 'Gupta', 'Jain', 'Aggarwal', 'Yadav', 'Chauhan', 'Malhotra',
  'Bansal', 'Kapoor', 'Mehta', 'Saxena', 'Bhatia', 'Khanna', 'Arora', 'Tiwari', 'Pandey', 'Mishra',
  'Chaudhary', 'Rastogi', 'Goyal', 'Mittal', 'Taneja', 'Khurana', 'Srivastava', 'Dubey', 'Choudhury', 'Nair'
];

const routeMap = {
  'Water Supply / Sewage': 'Jal Board',
  'Electricity': 'BSES / TPDDL',
  'Roads / Footpaths': 'PWD',
  'Garbage / Sanitation': 'MCD',
  'Encroachment': 'Revenue Dept.',
  'Law & Order': 'Delhi Police',
  'Street Lighting': 'BSES / TPDDL',
  'Property / Revenue': 'Revenue Dept.',
};

const districts = [
  'New Delhi', 'North Delhi', 'North West Delhi', 'West Delhi', 'South West Delhi',
  'South Delhi', 'South East Delhi', 'Central Delhi', 'East Delhi', 'North East Delhi', 'Shahdara'
];

const wards = {
  'New Delhi': ['Connaught Place', 'Chanakyapuri', 'Lodhi Colony', 'Barakhamba'],
  'North Delhi': ['Civil Lines', 'Model Town', 'Kamla Nagar', 'Sadar Bazaar'],
  'North West Delhi': ['Rohini Sec 7', 'Rohini Sec 14', 'Pitampura', 'Shalimar Bagh'],
  'West Delhi': ['Rajouri Garden', 'Tilak Nagar', 'Janakpuri', 'Hari Nagar'],
  'South West Delhi': ['Dwarka Sec 12', 'Dwarka Sec 6', 'Najafgarh', 'Uttam Nagar'],
  'South Delhi': ['Saket', 'Hauz Khas', 'Mehrauli', 'Malviya Nagar'],
  'South East Delhi': ['Lajpat Nagar', 'Okhla', 'Jangpura', 'Kalkaji'],
  'Central Delhi': ['Karol Bagh', 'Paharganj', 'Rajender Nagar', 'Daryaganj'],
  'East Delhi': ['Preet Vihar', 'Laxmi Nagar', 'Mayur Vihar', 'Patparganj'],
  'North East Delhi': ['Mustafabad', 'Seelampur', 'Jaffrabad', 'Maujpur'],
  'Shahdara': ['Shahdara', 'Vivek Vihar', 'Anand Vihar', 'Dilshad Garden'],
};

const statuses = ['New', 'Assigned', 'In Progress', 'Overdue', 'Resolved'];
const priorities = ['low', 'med', 'high'];

const descriptions = {
  'Water Supply / Sewage': [
    'Broken water pipeline flooding the road near main market area',
    'No water supply for the past 3 days in our colony',
    'Sewage overflow near school premises causing health hazard',
    'Contaminated water coming from taps, yellowish color observed',
    'Water tanker not arriving on schedule, residents facing acute shortage',
    'Leaking water main near metro station gate flooding pedestrian pathway',
    'Open sewage drain near residential area emitting foul smell',
    'Underground water pipe burst causing road cave-in',
    'Low water pressure in all taps since last week',
    'Sewage backflow into basement of residential apartments',
    'Water logging due to blocked drainage after monsoon rains',
    'Broken handpump in community park not repaired for 2 months',
  ],
  'Electricity': [
    'Frequent power cuts lasting 4-6 hours daily in our area',
    'Exposed electrical wires dangling near children park, extremely dangerous',
    'Street transformer sparking and making loud noise at night',
    'Electricity meter reading incorrect, inflated bill received',
    'No power connection restored after maintenance work 5 days ago',
    'Voltage fluctuation damaging home appliances repeatedly',
    'Burnt street light pole near bus stop creating dark zone',
    'Overloaded transformer causing frequent tripping in colony',
    'New electricity connection pending for over 60 days despite application',
    'Power theft from illegal hookups in neighboring property',
  ],
  'Roads / Footpaths': [
    'Massive pothole on main arterial road causing accidents',
    'Footpath completely broken, senior citizens unable to walk safely',
    'Road resurfacing work left incomplete for over 2 weeks',
    'Speed breaker too high, vehicles getting damaged regularly',
    'Road divider missing near school zone, very dangerous for children',
    'Construction debris dumped on road blocking traffic flow',
    'Waterlogged road due to poor drainage, impassable during rains',
    'Road markings completely faded at busy intersection',
    'Damaged manhole cover on main road posing serious risk to vehicles',
    'Unauthorized road cutting for cable laying not restored properly',
  ],
  'Garbage / Sanitation': [
    'Garbage not collected from our colony for the past 5 days',
    'Overflowing community dustbin spreading foul smell and diseases',
    'Stray animals tearing garbage bags, waste scattered everywhere',
    'No door-to-door garbage collection service in our block',
    'Construction waste illegally dumped in vacant plot near school',
    'Public toilet in market area extremely unclean and non-functional',
    'Dead animal carcass on road not removed despite multiple complaints',
    'Garbage burning in open area causing severe air pollution',
    'Drain choked with garbage causing waterlogging in residential lanes',
    'MCD garbage truck skipping our lane for over a week now',
  ],
  'Encroachment': [
    'Illegal vendors blocking footpath near metro station exit',
    'Unauthorized construction extending into public road space',
    'Encroachment on park land by local shops for storage',
    'Illegal parking lot set up on government land near market',
    'Street vendors obstructing emergency vehicle access in narrow lane',
    'Unauthorized religious structure built on public footpath',
    'Temporary shops permanently occupying public walking space',
    'Illegal boundary wall extension reducing road width significantly',
  ],
  'Law & Order': [
    'Regular eve teasing incidents near bus stop, women feel unsafe',
    'Illegal liquor shop operating near school zone in residential area',
    'Loud music and parties causing noise pollution every night',
    'Chain snatching incidents increasing in our locality',
    'Stray dog menace, pack of aggressive dogs attacking children',
    'Drug peddling activity suspected in abandoned building nearby',
    'Unauthorized parking mafia charging money on public roads',
    'Street fights and rowdy behavior near market every evening',
  ],
  'Street Lighting': [
    'All street lights non-functional in our lane for past 10 days',
    'Dark stretch on main road causing safety concerns for women',
    'Damaged street light pole leaning dangerously towards road',
    'Timer malfunction, street lights staying on during daytime wasting electricity',
  ],
  'Property / Revenue': [
    'Property tax assessment incorrect, seeking reassessment',
    'Birth certificate not issued despite application 45 days ago',
    'Land ownership dispute with government records showing wrong name',
    'Pension payment delayed for 3 months for retired government employee',
  ],
};

const targetCount = 200;
let grievanceQueries = `-- Grievances Seed Data (${targetCount} rows)\nINSERT INTO grievances (id, citizen_name, mobile, district, ward, category, description, priority, status, assigned_department, escalated, officer_notes, created_at, updated_at, resolved_at) VALUES\n`;

let activityLogQueries = `\n-- Activity Log Seed Data\nINSERT INTO activity_log (grievance_id, action, from_status, to_status, performed_by, notes, created_at) VALUES\n`;

let notificationQueries = `\n-- Notifications Seed Data\nINSERT INTO notifications (type, title, message, is_read, source, created_at) VALUES\n`;

const activityRows = [];
const now = new Date();

for (let i = 0; i < targetCount; i++) {
  const id = `GR-${25000 + i}`;
  const firstName = firstNames[i % firstNames.length];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const citizen = `${firstName} ${lastName}`;
  const mobile = `98${Math.floor(10000000 + Math.random() * 90000000)}`;
  const district = districts[i % districts.length];
  const wardList = wards[district];
  const ward = wardList[Math.floor(Math.random() * wardList.length)];

  const categories = Object.keys(routeMap);
  let category;
  // Weighted distribution: MCD and Jal Board dominate
  if (i < 50) category = 'Garbage / Sanitation';
  else if (i < 90) category = 'Water Supply / Sewage';
  else if (i < 120) category = 'Electricity';
  else if (i < 145) category = 'Roads / Footpaths';
  else if (i < 165) category = 'Encroachment';
  else if (i < 180) category = 'Law & Order';
  else if (i < 190) category = 'Street Lighting';
  else category = 'Property / Revenue';

  const assigned_department = routeMap[category];
  const descList = descriptions[category];
  const description = descList[i % descList.length].replace(/'/g, "''");

  // Status weighting: 55% Resolved, 8% Overdue, 17% In Progress, 12% Assigned, 8% New
  let status = 'Resolved';
  const r = Math.random();
  if (r < 0.08) status = 'Overdue';
  else if (r < 0.25) status = 'In Progress';
  else if (r < 0.37) status = 'Assigned';
  else if (r < 0.45) status = 'New';

  const priority = i < 30 ? (Math.random() < 0.6 ? 'high' : 'med') :
                   i < 90 ? priorities[Math.floor(Math.random() * priorities.length)] :
                   (Math.random() < 0.4 ? 'high' : priorities[Math.floor(Math.random() * priorities.length)]);

  const escalated = (status === 'Overdue' || (priority === 'high' && status !== 'Resolved')) ? 'TRUE' : 'FALSE';

  // Date logic
  let createdDate = new Date(now);
  let resolvedDate = null;
  let updatedDate = new Date(now);

  if (status === 'Overdue') {
    createdDate.setDate(now.getDate() - (7 + Math.floor(Math.random() * 14)));
    updatedDate = new Date(createdDate);
    updatedDate.setDate(createdDate.getDate() + 2);
  } else if (status === 'New') {
    createdDate.setHours(now.getHours() - Math.floor(Math.random() * 12));
    updatedDate = new Date(createdDate);
  } else if (status === 'Resolved') {
    const daysAgo = 1 + Math.floor(Math.random() * 25);
    createdDate.setDate(now.getDate() - daysAgo);
    const resolutionDays = 1 + Math.floor(Math.random() * 10);
    resolvedDate = new Date(createdDate);
    resolvedDate.setDate(createdDate.getDate() + resolutionDays);
    if (resolvedDate > now) resolvedDate = new Date(now.getTime() - Math.random() * 86400000);
    updatedDate = new Date(resolvedDate);
  } else if (status === 'In Progress') {
    createdDate.setDate(now.getDate() - (2 + Math.floor(Math.random() * 7)));
    updatedDate = new Date(createdDate);
    updatedDate.setDate(createdDate.getDate() + 1 + Math.floor(Math.random() * 2));
  } else if (status === 'Assigned') {
    createdDate.setDate(now.getDate() - (1 + Math.floor(Math.random() * 4)));
    updatedDate = new Date(createdDate);
    updatedDate.setHours(createdDate.getHours() + 2 + Math.floor(Math.random() * 12));
  }

  const officerNotes = status === 'Resolved' ? `'Resolved by field team. Verified on-site.'` :
                       status === 'In Progress' ? `'Team dispatched. Work in progress.'` :
                       status === 'Overdue' ? `'Awaiting department response. Escalated.'` :
                       status === 'Assigned' ? `'Assigned to field officer.'` : 'NULL';

  const resolvedAtStr = resolvedDate ? `'${resolvedDate.toISOString()}'` : 'NULL';

  const isLast = i === targetCount - 1;
  grievanceQueries += `('${id}', '${citizen}', '${mobile}', '${district}', '${ward}', '${category}', '${description}', '${priority}', '${status}', '${assigned_department}', ${escalated}, ${officerNotes}, '${createdDate.toISOString()}', '${updatedDate.toISOString()}', ${resolvedAtStr})`;
  grievanceQueries += isLast ? `;\n` : `,\n`;

  // Activity log entries
  const logDate1 = new Date(createdDate);
  activityRows.push(`('${id}', 'Grievance registered via Web Portal', NULL, 'New', 'System', 'Auto-registered from citizen submission', '${logDate1.toISOString()}')`);

  if (status !== 'New') {
    const logDate2 = new Date(logDate1);
    logDate2.setHours(logDate1.getHours() + 1 + Math.floor(Math.random() * 4));
    activityRows.push(`('${id}', 'Status updated', 'New', 'Assigned', 'Dept. Coordinator', 'Assigned to field team', '${logDate2.toISOString()}')`);

    if (status === 'In Progress' || status === 'Resolved' || status === 'Overdue') {
      const logDate3 = new Date(logDate2);
      logDate3.setHours(logDate2.getHours() + 4 + Math.floor(Math.random() * 20));
      activityRows.push(`('${id}', 'Status updated', 'Assigned', 'In Progress', 'Field Officer', 'Work commenced on site', '${logDate3.toISOString()}')`);

      if (status === 'Resolved') {
        const logDate4 = resolvedDate || new Date(logDate3.getTime() + 86400000);
        activityRows.push(`('${id}', 'Status updated', 'In Progress', 'Resolved', 'Field Officer', 'Issue resolved and verified', '${logDate4.toISOString()}')`);
      }
      if (status === 'Overdue') {
        const logDate4 = new Date(logDate3);
        logDate4.setDate(logDate3.getDate() + 5);
        activityRows.push(`('${id}', 'SLA breach detected', 'In Progress', 'Overdue', 'SLA Monitor', 'Resolution deadline exceeded', '${logDate4.toISOString()}')`);
      }
    }
  }
}

// Build activity log query
activityLogQueries += activityRows.join(',\n') + ';\n';

// Notification seed data
const notifications = [
  [`'critical'`, `'Systemic Issue: 47 water supply complaints in North West Delhi'`, `'Pattern engine detected recurring water supply disruption in Rohini Sec 7-14 area. 47 complaints filed in last 7 days from the same zone. Infrastructure failure suspected.'`, `FALSE`, `'Pattern Analysis'`, `'${new Date(now.getTime() - 120000).toISOString()}'`],
  [`'critical'`, `'SLA Breach: GR-25033 exceeded 7-day resolution window'`, `'Grievance GR-25033 (Water supply disruption in New Delhi) has exceeded the 7-day SLA. No status update received from Jal Board.'`, `FALSE`, `'SLA Monitor'`, `'${new Date(now.getTime() - 1080000).toISOString()}'`],
  [`'warning'`, `'MCD department load at 82% — capacity alert'`, `'MCD has 50+ active grievances. Consider redistributing workload or escalating to additional contractors for faster resolution.'`, `FALSE`, `'Capacity Monitor'`, `'${new Date(now.getTime() - 3600000).toISOString()}'`],
  [`'info'`, `'Weekly report ready: Grievance Resolution Summary'`, `'Weekly summary generated: 200 grievances filed, 110 resolved (55%). Top performing department: Revenue Dept. Lowest: MCD.'`, `FALSE`, `'Report Engine'`, `'${new Date(now.getTime() - 10800000).toISOString()}'`],
  [`'info'`, `'SMS notifications sent to 87 citizens on resolution updates'`, `'Batch SMS delivery completed. 87 citizens notified about grievance status changes in the last 6 hours.'`, `TRUE`, `'Citizen Comms'`, `'${new Date(now.getTime() - 21600000).toISOString()}'`],
  [`'warning'`, `'Electricity complaints surge in East Delhi (+35%)'`, `'BSES / TPDDL region showing 35% increase in electricity complaints this week. Possible grid infrastructure issue.'`, `FALSE`, `'Trend Analysis'`, `'${new Date(now.getTime() - 7200000).toISOString()}'`],
  [`'critical'`, `'Sewage overflow near school — Health hazard alert'`, `'GR-25039 flagged as health hazard. Sewage overflow near primary school in South East Delhi. Requires immediate intervention.'`, `FALSE`, `'Priority Alert'`, `'${new Date(now.getTime() - 900000).toISOString()}'`],
  [`'info'`, `'New department officer onboarded: PWD North Zone'`, `'Officer Sunil Verma has been added to the PWD North Zone team. Grievance assignments can now be routed.'`, `TRUE`, `'Admin'`, `'${new Date(now.getTime() - 86400000).toISOString()}'`],
];

notificationQueries += notifications.map(n => `(${n.join(', ')})`).join(',\n') + ';\n';

// Systemic flags seed
const flagQueries = `
-- Systemic Flags Seed Data
INSERT INTO systemic_flags (district, issue_pattern, density_threshold, severity, created_at) VALUES
('North West Delhi', 'Water supply disruption — Rohini Sec 7–14 cluster', 47, 'Critical', '${new Date(now.getTime() - 86400000).toISOString()}'),
('Shahdara', 'Garbage pickup failure — Zone 3 contractor non-compliance', 31, 'High', '${new Date(now.getTime() - 172800000).toISOString()}'),
('South West Delhi', 'Power outages — Dwarka sub-city peak load pattern', 24, 'High', '${new Date(now.getTime() - 259200000).toISOString()}'),
('North East Delhi', 'Sewage overflow — Mustafabad drainage infrastructure', 19, 'Medium', '${new Date(now.getTime() - 345600000).toISOString()}'),
('East Delhi', 'Road pothole cluster — Laxmi Nagar arterial roads', 15, 'Medium', '${new Date(now.getTime() - 432000000).toISOString()}');
`;

const fullSeed = grievanceQueries + activityLogQueries + notificationQueries + flagQueries;

fs.writeFileSync('../database/seed.sql', fullSeed);
console.log(`Generated database/seed.sql with ${targetCount} grievances + activity logs + notifications + systemic flags`);
