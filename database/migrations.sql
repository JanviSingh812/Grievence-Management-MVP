-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create ENUM types
CREATE TYPE user_role AS ENUM ('citizen', 'department_officer', 'cm_admin');
CREATE TYPE grievance_priority AS ENUM ('high', 'med', 'low');
CREATE TYPE grievance_status AS ENUM ('New', 'Assigned', 'In Progress', 'Overdue', 'Resolved');
CREATE TYPE flag_severity AS ENUM ('Critical', 'High', 'Medium');

-- Create users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  role user_role NOT NULL,
  department TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create grievances table
CREATE TABLE grievances (
  id VARCHAR(20) PRIMARY KEY,
  citizen_name TEXT NOT NULL,
  mobile TEXT,
  district TEXT NOT NULL,
  ward TEXT,
  category TEXT NOT NULL,
  description TEXT,
  priority grievance_priority NOT NULL,
  status grievance_status NOT NULL DEFAULT 'New',
  assigned_department TEXT,
  officer_notes TEXT,
  escalated BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP WITH TIME ZONE,
  due_date TIMESTAMP WITH TIME ZONE
);

-- Create activity_log table for audit trail
CREATE TABLE activity_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  grievance_id VARCHAR(20) NOT NULL REFERENCES grievances(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  from_status TEXT,
  to_status TEXT,
  performed_by TEXT DEFAULT 'System',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create systemic_flags table
CREATE TABLE systemic_flags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  district TEXT NOT NULL,
  issue_pattern TEXT NOT NULL,
  density_threshold INTEGER NOT NULL,
  severity flag_severity NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create notifications table
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type TEXT NOT NULL DEFAULT 'info',
  title TEXT NOT NULL,
  message TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  source TEXT DEFAULT 'System',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Performance indexes
CREATE INDEX idx_grievances_district ON grievances(district);
CREATE INDEX idx_grievances_status ON grievances(status);
CREATE INDEX idx_grievances_category ON grievances(category);
CREATE INDEX idx_grievances_department ON grievances(assigned_department);
CREATE INDEX idx_grievances_priority ON grievances(priority);
CREATE INDEX idx_grievances_created_at ON grievances(created_at);
CREATE INDEX idx_activity_log_grievance ON activity_log(grievance_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);
