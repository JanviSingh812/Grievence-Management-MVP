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
  department_id UUID, -- Assuming departments could be their own table, but using text for simplicity here if needed
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create grievances table
CREATE TABLE grievances (
  id VARCHAR(20) PRIMARY KEY, -- E.g. GR-24892
  citizen_name TEXT NOT NULL,
  mobile TEXT,
  district TEXT NOT NULL,
  ward TEXT,
  category TEXT NOT NULL,
  description TEXT,
  priority grievance_priority NOT NULL,
  status grievance_status NOT NULL DEFAULT 'New',
  assigned_department TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  due_date TIMESTAMP WITH TIME ZONE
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
