const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
const PDFDocument = require('pdfkit');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// ─── INTAKE: Create new grievance ─────────────────────────────────────────────
app.post('/api/grievances', async (req, res) => {
  try {
    const { citizenName, mobile, district, ward, category, description, priority } = req.body;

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

    const assigned_department = routeMap[category] || 'General Administration';
    const newId = `GR-${Math.floor(26000 + Math.random() * 4000)}`;
    const now = new Date().toISOString();

    const newGrievance = {
      id: newId,
      citizen_name: citizenName,
      mobile,
      district,
      ward: ward || null,
      category,
      description,
      priority,
      status: 'New',
      assigned_department,
      escalated: priority === 'high',
      created_at: now,
      updated_at: now,
    };

    const { data, error } = await supabase
      .from('grievances')
      .insert([newGrievance])
      .select();

    if (error) {
      console.error('Error inserting grievance:', error);
      return res.status(500).json({ success: false, error: error.message });
    }

    // Create activity log entry
    await supabase.from('activity_log').insert([{
      grievance_id: newId,
      action: 'Grievance registered via Web Portal',
      from_status: null,
      to_status: 'New',
      performed_by: 'System',
      notes: `Filed by ${citizenName}. Auto-routed to ${assigned_department}.`,
      created_at: now,
    }]);

    console.log(`[SMS MOCK] Sent to ${mobile}: Grievance ${newId} registered. Routed to ${assigned_department}`);

    res.status(201).json({ success: true, grievance: data[0] });
  } catch (err) {
    console.error('Intake Error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── TRACKING: List grievances with filters, search, pagination ───────────────
app.get('/api/grievances', async (req, res) => {
  try {
    const { filter, search, department, district, dateFrom, dateTo, page = 1, limit = 25 } = req.query;

    let query = supabase.from('grievances').select('*', { count: 'exact' })
      .order('created_at', { ascending: false });

    // Status filter
    if (filter === 'high') query = query.eq('priority', 'high');
    else if (filter === 'resolved') query = query.eq('status', 'Resolved');
    else if (filter === 'overdue') query = query.eq('status', 'Overdue');
    else if (filter === 'new') query = query.eq('status', 'New');
    else if (filter === 'in-progress') query = query.eq('status', 'In Progress');
    else if (filter === 'assigned') query = query.eq('status', 'Assigned');

    // Search by ID, citizen name, or description
    if (search) {
      query = query.or(`id.ilike.%${search}%,citizen_name.ilike.%${search}%,description.ilike.%${search}%`);
    }

    // Department filter
    if (department && department !== 'all') {
      query = query.eq('assigned_department', department);
    }

    // District filter
    if (district && district !== 'all') {
      query = query.eq('district', district);
    }

    // Date range filter
    if (dateFrom) query = query.gte('created_at', `${dateFrom}T00:00:00Z`);
    if (dateTo) query = query.lte('created_at', `${dateTo}T23:59:59Z`);

    // Pagination
    const pageNum = parseInt(page);
    const pageSize = parseInt(limit);
    const from = (pageNum - 1) * pageSize;
    const to = from + pageSize - 1;
    query = query.range(from, to);

    const { data, error, count } = await query;

    if (error) {
      console.error('Error fetching grievances:', error);
      return res.status(500).json({ error: error.message });
    }

    const formattedData = data.map(g => ({
      ...g,
      title: g.description ? (g.description.length > 60 ? g.description.substring(0, 60) + '...' : g.description) : 'No description',
      dept: g.assigned_department,
    }));

    res.json({
      data: formattedData,
      total: count,
      page: pageNum,
      totalPages: Math.ceil(count / pageSize),
    });
  } catch (err) {
    console.error('Tracking Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ─── SINGLE GRIEVANCE: Get by ID with activity log ────────────────────────────
app.get('/api/grievances/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data: grievance, error: gError } = await supabase
      .from('grievances')
      .select('*')
      .eq('id', id)
      .single();

    if (gError || !grievance) {
      return res.status(404).json({ error: 'Grievance not found' });
    }

    const { data: logs } = await supabase
      .from('activity_log')
      .select('*')
      .eq('grievance_id', id)
      .order('created_at', { ascending: true });

    res.json({ ...grievance, activity_log: logs || [] });
  } catch (err) {
    console.error('Single Grievance Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ─── STATUS UPDATE: Update grievance status with audit trail ──────────────────
app.patch('/api/grievances/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes, performedBy = 'CM Dashboard Officer' } = req.body;

    // Get current grievance
    const { data: current } = await supabase
      .from('grievances')
      .select('status')
      .eq('id', id)
      .single();

    if (!current) return res.status(404).json({ error: 'Grievance not found' });

    const now = new Date().toISOString();
    const updateData = {
      status,
      updated_at: now,
      officer_notes: notes || null,
    };

    if (status === 'Resolved') {
      updateData.resolved_at = now;
    }

    const { data, error } = await supabase
      .from('grievances')
      .update(updateData)
      .eq('id', id)
      .select();

    if (error) return res.status(500).json({ error: error.message });

    // Create activity log entry
    await supabase.from('activity_log').insert([{
      grievance_id: id,
      action: 'Status updated',
      from_status: current.status,
      to_status: status,
      performed_by: performedBy,
      notes: notes || `Status changed from ${current.status} to ${status}`,
      created_at: now,
    }]);

    res.json({ success: true, grievance: data[0] });
  } catch (err) {
    console.error('Status Update Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ─── ANALYTICS: Comprehensive dashboard analytics ─────────────────────────────
app.get('/api/analytics', async (req, res) => {
  try {
    // Total count
    const { count: total } = await supabase.from('grievances').select('*', { count: 'exact', head: true });

    // Pending count (not resolved)
    const { count: pending } = await supabase.from('grievances').select('*', { count: 'exact', head: true }).neq('status', 'Resolved');

    // Resolved today
    const todayStr = new Date().toISOString().split('T')[0];
    const { count: resolvedToday } = await supabase.from('grievances').select('*', { count: 'exact', head: true })
      .eq('status', 'Resolved').gte('resolved_at', `${todayStr}T00:00:00Z`);

    // Overdue count
    const { count: overdueCount } = await supabase.from('grievances').select('*', { count: 'exact', head: true }).eq('status', 'Overdue');

    // Escalated count
    const { count: escalatedCount } = await supabase.from('grievances').select('*', { count: 'exact', head: true }).eq('escalated', true).neq('status', 'Resolved');

    // Average resolution time (from resolved grievances)
    const { data: resolvedGrievances } = await supabase.from('grievances').select('created_at, resolved_at')
      .eq('status', 'Resolved').not('resolved_at', 'is', null).limit(200);

    let avgResolutionDays = 0;
    if (resolvedGrievances && resolvedGrievances.length > 0) {
      const totalDays = resolvedGrievances.reduce((sum, g) => {
        const diff = new Date(g.resolved_at) - new Date(g.created_at);
        return sum + (diff / (1000 * 60 * 60 * 24));
      }, 0);
      avgResolutionDays = Math.round((totalDays / resolvedGrievances.length) * 10) / 10;
    }

    // Department stats
    const depts = ['MCD', 'Jal Board', 'BSES / TPDDL', 'PWD', 'Revenue Dept.', 'Delhi Police'];
    const deptStats = await Promise.all(depts.map(async (d) => {
      const { count: deptTotal } = await supabase.from('grievances').select('*', { count: 'exact', head: true }).eq('assigned_department', d);
      const { count: deptResolved } = await supabase.from('grievances').select('*', { count: 'exact', head: true }).eq('assigned_department', d).eq('status', 'Resolved');
      const rate = deptTotal === 0 ? 0 : Math.round((deptResolved / deptTotal) * 100);
      return { name: d, count: deptTotal || 0, resolved: deptResolved || 0, rate };
    }));

    // District stats (hotspots)
    const districts = ['New Delhi', 'North Delhi', 'North West Delhi', 'West Delhi', 'South West Delhi',
      'South Delhi', 'South East Delhi', 'Central Delhi', 'East Delhi', 'North East Delhi', 'Shahdara'];
    const hotspotStats = await Promise.all(districts.map(async (d) => {
      const { count } = await supabase.from('grievances').select('*', { count: 'exact', head: true }).eq('district', d);
      const { count: resolvedCount } = await supabase.from('grievances').select('*', { count: 'exact', head: true }).eq('district', d).eq('status', 'Resolved');
      return { name: d, count: count || 0, resolved: resolvedCount || 0, delta: count > 20 ? 'up' : count > 12 ? 'stable' : 'down' };
    }));

    // Category breakdown
    const categories = ['Garbage / Sanitation', 'Water Supply / Sewage', 'Electricity', 'Roads / Footpaths', 'Encroachment', 'Law & Order', 'Street Lighting', 'Property / Revenue'];
    const categoryStats = await Promise.all(categories.map(async (c) => {
      const { count } = await supabase.from('grievances').select('*', { count: 'exact', head: true }).eq('category', c);
      return { name: c, count: count || 0 };
    }));

    // Systemic flags from DB
    const { data: flags } = await supabase.from('systemic_flags').select('*').order('created_at', { ascending: false });

    // Resolution rate
    const resolutionRate = total > 0 ? Math.round(((total - pending) / total) * 100) : 0;

    res.json({
      total: total || 0,
      pending: pending || 0,
      resolvedToday: resolvedToday || 0,
      overdueCount: overdueCount || 0,
      escalatedCount: escalatedCount || 0,
      avgResolutionDays,
      resolutionRate,
      departments: deptStats,
      hotspots: hotspotStats,
      categories: categoryStats,
      systemicFlags: flags || [],
    });
  } catch (err) {
    console.error('Analytics Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ─── ANALYTICS TRENDS: Daily intake vs resolved (30 days) ─────────────────────
app.get('/api/analytics/trends', async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 14;
    const trends = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayLabel = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

      const { count: intake } = await supabase.from('grievances').select('*', { count: 'exact', head: true })
        .gte('created_at', `${dateStr}T00:00:00Z`).lte('created_at', `${dateStr}T23:59:59Z`);

      const { count: resolved } = await supabase.from('grievances').select('*', { count: 'exact', head: true })
        .eq('status', 'Resolved')
        .gte('resolved_at', `${dateStr}T00:00:00Z`).lte('resolved_at', `${dateStr}T23:59:59Z`);

      trends.push({ date: dateStr, label: dayLabel, intake: intake || 0, resolved: resolved || 0 });
    }

    res.json(trends);
  } catch (err) {
    console.error('Trends Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ─── TRANSPARENCY: Citizen-facing grievance lookup ────────────────────────────
app.get('/api/transparency/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data: grievance } = await supabase.from('grievances')
      .select('id, category, description, district, ward, status, assigned_department, created_at, resolved_at')
      .eq('id', id).single();

    if (!grievance) return res.status(404).json({ error: 'Grievance not found. Please check the ID and try again.' });

    const { data: logs } = await supabase.from('activity_log')
      .select('action, to_status, created_at, notes')
      .eq('grievance_id', id)
      .order('created_at', { ascending: true });

    // Calculate estimated completion based on dept average
    let estimatedDays = null;
    if (grievance.status !== 'Resolved') {
      const { data: deptResolved } = await supabase.from('grievances')
        .select('created_at, resolved_at')
        .eq('assigned_department', grievance.assigned_department)
        .eq('status', 'Resolved')
        .not('resolved_at', 'is', null)
        .limit(50);

      if (deptResolved && deptResolved.length > 0) {
        const avgDays = deptResolved.reduce((sum, g) => {
          return sum + (new Date(g.resolved_at) - new Date(g.created_at)) / (1000 * 60 * 60 * 24);
        }, 0) / deptResolved.length;
        const elapsed = (Date.now() - new Date(grievance.created_at)) / (1000 * 60 * 60 * 24);
        estimatedDays = Math.max(1, Math.round(avgDays - elapsed));
      }
    }

    res.json({ ...grievance, timeline: logs || [], estimatedDays });
  } catch (err) {
    console.error('Transparency Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ─── TRANSPARENCY: Recent public resolutions ──────────────────────────────────
app.get('/api/transparency/feed/resolved', async (req, res) => {
  try {
    const { data } = await supabase.from('grievances')
      .select('id, description, district, assigned_department, created_at, resolved_at')
      .eq('status', 'Resolved')
      .not('resolved_at', 'is', null)
      .order('resolved_at', { ascending: false })
      .limit(10);

    const feed = (data || []).map(g => {
      const days = ((new Date(g.resolved_at) - new Date(g.created_at)) / (1000 * 60 * 60 * 24)).toFixed(1);
      return { ...g, resolutionDays: parseFloat(days) };
    });

    res.json(feed);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── NOTIFICATIONS ────────────────────────────────────────────────────────────
app.get('/api/notifications', async (req, res) => {
  try {
    const { data, error } = await supabase.from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) return res.status(500).json({ error: error.message });

    const { count: unreadCount } = await supabase.from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('is_read', false);

    res.json({ notifications: data || [], unreadCount: unreadCount || 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/notifications/:id/read', async (req, res) => {
  try {
    const { id } = req.params;
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/notifications/read-all', async (req, res) => {
  try {
    await supabase.from('notifications').update({ is_read: true }).eq('is_read', false);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── OVERVIEW STATS (lightweight for topbar) ──────────────────────────────────
app.get('/api/stats/overview', async (req, res) => {
  try {
    const { count: total } = await supabase.from('grievances').select('*', { count: 'exact', head: true });
    const { count: pending } = await supabase.from('grievances').select('*', { count: 'exact', head: true }).neq('status', 'Resolved');
    const { count: overdue } = await supabase.from('grievances').select('*', { count: 'exact', head: true }).eq('status', 'Overdue');

    const { count: unreadNotifs } = await supabase.from('notifications')
      .select('*', { count: 'exact', head: true }).eq('is_read', false);

    res.json({ total: total || 0, pending: pending || 0, overdue: overdue || 0, unreadNotifs: unreadNotifs || 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── REPORTS: PDF Generation with real data ───────────────────────────────────
app.post('/api/reports/generate', async (req, res) => {
  try {
    const { reportType = 'Monthly Summary', period = 'Current' } = req.body || {};

    // Fetch real stats
    const { count: total } = await supabase.from('grievances').select('*', { count: 'exact', head: true });
    const { count: resolved } = await supabase.from('grievances').select('*', { count: 'exact', head: true }).eq('status', 'Resolved');
    const { count: pending } = await supabase.from('grievances').select('*', { count: 'exact', head: true }).neq('status', 'Resolved');
    const { count: overdue } = await supabase.from('grievances').select('*', { count: 'exact', head: true }).eq('status', 'Overdue');

    // Department breakdown
    const depts = ['MCD', 'Jal Board', 'BSES / TPDDL', 'PWD', 'Revenue Dept.', 'Delhi Police'];
    const deptData = await Promise.all(depts.map(async (d) => {
      const { count: dTotal } = await supabase.from('grievances').select('*', { count: 'exact', head: true }).eq('assigned_department', d);
      const { count: dResolved } = await supabase.from('grievances').select('*', { count: 'exact', head: true }).eq('assigned_department', d).eq('status', 'Resolved');
      // Avg resolution for this dept
      const { data: dResolvedData } = await supabase.from('grievances').select('created_at, resolved_at')
        .eq('assigned_department', d).eq('status', 'Resolved').not('resolved_at', 'is', null).limit(100);
      let avgDays = 0;
      if (dResolvedData && dResolvedData.length > 0) {
        avgDays = dResolvedData.reduce((s, g) => s + (new Date(g.resolved_at) - new Date(g.created_at)) / 86400000, 0) / dResolvedData.length;
      }
      return { name: d, assigned: dTotal || 0, resolved: dResolved || 0, rate: dTotal ? Math.round((dResolved / dTotal) * 100) : 0, avgDays: Math.round(avgDays * 10) / 10 };
    }));

    // Build PDF
    const doc = new PDFDocument({ margin: 50 });
    const buffers = [];
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => {
      const pdfData = Buffer.concat(buffers);
      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="cm_grievance_report_${new Date().toISOString().split('T')[0]}.pdf"`,
      });
      res.send(pdfData);
    });

    // Header
    doc.fontSize(20).font('Helvetica-Bold').text('Government of NCT of Delhi', { align: 'center' });
    doc.fontSize(14).font('Helvetica').text("Chief Minister's Grievance Dashboard", { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(11).text(`${reportType} — Generated on ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`, { align: 'center' });
    doc.moveDown(1);

    // Divider
    doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke('#94a3b8');
    doc.moveDown(1);

    // Summary
    doc.fontSize(14).font('Helvetica-Bold').text('Executive Summary');
    doc.moveDown(0.5);
    doc.fontSize(10).font('Helvetica');
    doc.text(`Total Grievances Filed: ${total || 0}`);
    doc.text(`Total Resolved: ${resolved || 0} (${total ? Math.round((resolved / total) * 100) : 0}%)`);
    doc.text(`Pending Resolution: ${pending || 0}`);
    doc.text(`Overdue / SLA Breach: ${overdue || 0}`);
    doc.moveDown(1);

    // Department Table
    doc.fontSize(14).font('Helvetica-Bold').text('Department Performance');
    doc.moveDown(0.5);

    // Table header
    const tableTop = doc.y;
    const colWidths = [130, 70, 100, 70, 70];
    const headers = ['Department', 'Assigned', 'Resolved', 'Rate', 'Avg Days'];
    doc.fontSize(9).font('Helvetica-Bold');
    let xPos = 50;
    headers.forEach((h, i) => {
      doc.text(h, xPos, tableTop, { width: colWidths[i] });
      xPos += colWidths[i];
    });

    doc.moveTo(50, tableTop + 14).lineTo(545, tableTop + 14).stroke('#e2e8f0');

    // Table rows
    doc.font('Helvetica').fontSize(9);
    let rowY = tableTop + 20;
    deptData.forEach(d => {
      xPos = 50;
      doc.text(d.name, xPos, rowY, { width: colWidths[0] }); xPos += colWidths[0];
      doc.text(String(d.assigned), xPos, rowY, { width: colWidths[1] }); xPos += colWidths[1];
      doc.text(`${d.resolved} (${d.rate}%)`, xPos, rowY, { width: colWidths[2] }); xPos += colWidths[2];
      doc.text(`${d.rate}%`, xPos, rowY, { width: colWidths[3] }); xPos += colWidths[3];
      doc.text(`${d.avgDays}d`, xPos, rowY, { width: colWidths[4] });
      rowY += 18;
    });

    doc.moveDown(3);

    // Footer
    doc.fontSize(8).fillColor('#94a3b8')
      .text('This report is auto-generated by the CM Grievance Dashboard. For queries, contact the IT Cell, Delhi Secretariat.', 50, 720, { align: 'center' });

    doc.end();
  } catch (err) {
    console.error('PDF Generation Error:', err);
    res.status(500).json({ error: 'PDF generation failed: ' + err.message });
  }
});

// ─── REPORTS: CSV export ──────────────────────────────────────────────────────
app.get('/api/reports/csv', async (req, res) => {
  try {
    const { data } = await supabase.from('grievances').select('*').order('created_at', { ascending: false });

    if (!data || data.length === 0) return res.status(404).json({ error: 'No data' });

    const headers = ['ID', 'Citizen', 'Mobile', 'District', 'Ward', 'Category', 'Description', 'Priority', 'Status', 'Department', 'Created', 'Resolved'];
    const rows = data.map(g => [
      g.id, g.citizen_name, g.mobile, g.district, g.ward || '', g.category,
      `"${(g.description || '').replace(/"/g, '""')}"`,
      g.priority, g.status, g.assigned_department,
      new Date(g.created_at).toLocaleDateString('en-IN'),
      g.resolved_at ? new Date(g.resolved_at).toLocaleDateString('en-IN') : 'Pending'
    ]);

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

    res.set({
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="grievances_export_${new Date().toISOString().split('T')[0]}.csv"`,
    });
    res.send(csv);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Grievance Dashboard API running on port ${PORT}`));
