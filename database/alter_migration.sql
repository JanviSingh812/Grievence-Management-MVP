-- ============================================================
-- Run this FIRST in Supabase SQL Editor before running seed.sql
-- This adds new columns and tables to your existing schema
-- ============================================================

-- 1. Add missing columns to grievances table
ALTER TABLE grievances ADD COLUMN IF NOT EXISTS ward TEXT;
ALTER TABLE grievances ADD COLUMN IF NOT EXISTS escalated BOOLEAN DEFAULT FALSE;
ALTER TABLE grievances ADD COLUMN IF NOT EXISTS officer_notes TEXT;
ALTER TABLE grievances ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE grievances ADD COLUMN IF NOT EXISTS resolved_at TIMESTAMP WITH TIME ZONE;

-- 2. Create activity_log table
CREATE TABLE IF NOT EXISTS activity_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  grievance_id VARCHAR(20) NOT NULL REFERENCES grievances(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  from_status TEXT,
  to_status TEXT,
  performed_by TEXT DEFAULT 'System',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type TEXT NOT NULL DEFAULT 'info',
  title TEXT NOT NULL,
  message TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  source TEXT DEFAULT 'System',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Performance indexes (safe - IF NOT EXISTS)
CREATE INDEX IF NOT EXISTS idx_grievances_district ON grievances(district);
CREATE INDEX IF NOT EXISTS idx_grievances_status ON grievances(status);
CREATE INDEX IF NOT EXISTS idx_grievances_category ON grievances(category);
CREATE INDEX IF NOT EXISTS idx_grievances_department ON grievances(assigned_department);
CREATE INDEX IF NOT EXISTS idx_grievances_priority ON grievances(priority);
CREATE INDEX IF NOT EXISTS idx_grievances_created_at ON grievances(created_at);
CREATE INDEX IF NOT EXISTS idx_activity_log_grievance ON activity_log(grievance_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(is_read);

-- 5. Clear old data so seed can run clean
TRUNCATE TABLE grievances CASCADE;
TRUNCATE TABLE notifications;
DELETE FROM systemic_flags;
