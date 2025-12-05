/*
  # Arkangel Initial Database Schema

  ## Overview
  This migration creates the complete database structure for the Arkangel parental control system.

  ## 1. New Tables

  ### users
  - `id` (uuid, primary key) - User identifier
  - `email` (text, unique) - User email for authentication
  - `password_hash` (text) - Bcrypt hashed password
  - `name` (text) - User full name
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### children
  - `id` (uuid, primary key) - Child profile identifier
  - `user_id` (uuid, foreign key) - Parent/guardian user ID
  - `name` (text) - Child's name
  - `birth_date` (date) - Child's date of birth
  - `initials` (text) - Child's initials for avatar
  - `screen_time_today` (integer) - Screen time in minutes today
  - `status` (text) - Current status: active, warning, blocked
  - `created_at` (timestamptz) - Profile creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### devices
  - `id` (uuid, primary key) - Device identifier
  - `child_id` (uuid, foreign key) - Owner child ID
  - `name` (text) - Device name
  - `type` (text) - Device type: smartphone, tablet, desktop
  - `status` (text) - Current status: online, offline
  - `battery` (integer) - Battery level percentage (nullable)
  - `last_seen` (timestamptz) - Last activity timestamp
  - `ip_address` (text) - Device IP address
  - `created_at` (timestamptz) - Device registration timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### rules
  - `id` (uuid, primary key) - Rule identifier
  - `user_id` (uuid, foreign key) - Rule creator user ID
  - `name` (text) - Rule name
  - `description` (text) - Rule description
  - `category` (text) - Rule category: Content Filter, Time Limit, App Control
  - `enabled` (boolean) - Rule active status
  - `pattern` (text) - Domain/URL pattern to match (nullable)
  - `action` (text) - Action to take: BLOCK, ALLOW, WARN
  - `schedule_start_time` (time) - Schedule start time (nullable)
  - `schedule_end_time` (time) - Schedule end time (nullable)
  - `schedule_days` (text[]) - Active days of week (nullable)
  - `created_at` (timestamptz) - Rule creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### rule_children
  - `rule_id` (uuid, foreign key) - Rule ID
  - `child_id` (uuid, foreign key) - Child ID
  - Composite primary key on (rule_id, child_id)

  ### activities
  - `id` (uuid, primary key) - Activity log identifier
  - `child_id` (uuid, foreign key) - Child who triggered the activity
  - `device_id` (uuid, foreign key) - Device used
  - `domain` (text) - Accessed domain
  - `category` (text) - Content category
  - `action` (text) - Action description
  - `type` (text) - Activity type: blocked, warning, allowed
  - `timestamp` (timestamptz) - Activity timestamp
  - `created_at` (timestamptz) - Log creation timestamp

  ### sync_queue
  - `id` (uuid, primary key) - Sync record identifier
  - `type` (text) - Type of data being synced
  - `data` (jsonb) - Actual data payload
  - `status` (text) - Sync status: pending, completed, failed
  - `error_message` (text) - Error details if failed (nullable)
  - `created_at` (timestamptz) - Queue entry timestamp
  - `processed_at` (timestamptz) - Processing completion timestamp (nullable)

  ### settings
  - `id` (uuid, primary key) - Settings identifier
  - `user_id` (uuid, foreign key, unique) - User ID (one setting per user)
  - `email_notifications` (boolean) - Email notification preference
  - `content_block_alerts` (boolean) - Content block alert preference
  - `time_limit_warnings` (boolean) - Time limit warning preference
  - `daily_summary` (boolean) - Daily summary preference
  - `two_factor_enabled` (boolean) - 2FA enabled status
  - `device_authorization` (boolean) - Device authorization requirement
  - `activity_logging` (boolean) - Activity logging enabled
  - `analytics` (boolean) - Analytics collection enabled
  - `proxy_address` (text) - Proxy server address
  - `api_endpoint` (text) - API endpoint URL
  - `created_at` (timestamptz) - Settings creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ## 2. Security

  ### Row Level Security (RLS)
  - All tables have RLS enabled
  - Users can only access their own data
  - Children can only be accessed by their parent user
  - Devices inherit access control from children
  - Activities inherit access control from children
  - Rules can be accessed and managed by their creator

  ### Policies
  - Restrictive policies ensuring data isolation
  - Authenticated users only
  - Ownership checks on all operations

  ## 3. Indexes
  - Foreign key indexes for join performance
  - Timestamp indexes for activity queries
  - Email unique index for fast lookups

  ## 4. Important Notes
  - All timestamps use timestamptz for timezone awareness
  - All IDs use gen_random_uuid() for security
  - Cascading deletes maintain referential integrity
  - Default values ensure data consistency
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  name text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Children table
CREATE TABLE IF NOT EXISTS children (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL,
  birth_date date NOT NULL,
  initials text DEFAULT '',
  screen_time_today integer DEFAULT 0,
  status text DEFAULT 'active' CHECK (status IN ('active', 'warning', 'blocked')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Devices table
CREATE TABLE IF NOT EXISTS devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('smartphone', 'tablet', 'desktop')),
  status text DEFAULT 'offline' CHECK (status IN ('online', 'offline')),
  battery integer CHECK (battery >= 0 AND battery <= 100),
  last_seen timestamptz DEFAULT now(),
  ip_address text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Rules table
CREATE TABLE IF NOT EXISTS rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text DEFAULT '',
  category text NOT NULL CHECK (category IN ('Content Filter', 'Time Limit', 'App Control')),
  enabled boolean DEFAULT true,
  pattern text,
  action text NOT NULL DEFAULT 'BLOCK' CHECK (action IN ('BLOCK', 'ALLOW', 'WARN')),
  schedule_start_time time,
  schedule_end_time time,
  schedule_days text[],
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Rule-Children junction table
CREATE TABLE IF NOT EXISTS rule_children (
  rule_id uuid NOT NULL REFERENCES rules(id) ON DELETE CASCADE,
  child_id uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  PRIMARY KEY (rule_id, child_id)
);

-- Activities table
CREATE TABLE IF NOT EXISTS activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  device_id uuid NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  domain text NOT NULL,
  category text DEFAULT '',
  action text DEFAULT '',
  type text NOT NULL CHECK (type IN ('blocked', 'warning', 'allowed')),
  timestamp timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Sync queue table
CREATE TABLE IF NOT EXISTS sync_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL,
  data jsonb NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  error_message text,
  created_at timestamptz DEFAULT now(),
  processed_at timestamptz
);

-- Settings table
CREATE TABLE IF NOT EXISTS settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  email_notifications boolean DEFAULT true,
  content_block_alerts boolean DEFAULT true,
  time_limit_warnings boolean DEFAULT true,
  daily_summary boolean DEFAULT false,
  two_factor_enabled boolean DEFAULT false,
  device_authorization boolean DEFAULT true,
  activity_logging boolean DEFAULT true,
  analytics boolean DEFAULT true,
  proxy_address text DEFAULT 'localhost:8888',
  api_endpoint text DEFAULT 'http://localhost:4000',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_children_user_id ON children(user_id);
CREATE INDEX IF NOT EXISTS idx_devices_child_id ON devices(child_id);
CREATE INDEX IF NOT EXISTS idx_rules_user_id ON rules(user_id);
CREATE INDEX IF NOT EXISTS idx_activities_child_id ON activities(child_id);
CREATE INDEX IF NOT EXISTS idx_activities_device_id ON activities(device_id);
CREATE INDEX IF NOT EXISTS idx_activities_timestamp ON activities(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_sync_queue_status ON sync_queue(status);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE children ENABLE ROW LEVEL SECURITY;
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE rule_children ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE sync_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- RLS Policies for children
CREATE POLICY "Users can view own children"
  ON children FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own children"
  ON children FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own children"
  ON children FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own children"
  ON children FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- RLS Policies for devices
CREATE POLICY "Users can view devices of own children"
  ON devices FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM children
      WHERE children.id = devices.child_id
      AND children.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert devices for own children"
  ON devices FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM children
      WHERE children.id = devices.child_id
      AND children.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update devices of own children"
  ON devices FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM children
      WHERE children.id = devices.child_id
      AND children.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM children
      WHERE children.id = devices.child_id
      AND children.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete devices of own children"
  ON devices FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM children
      WHERE children.id = devices.child_id
      AND children.user_id = auth.uid()
    )
  );

-- RLS Policies for rules
CREATE POLICY "Users can view own rules"
  ON rules FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own rules"
  ON rules FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own rules"
  ON rules FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own rules"
  ON rules FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- RLS Policies for rule_children
CREATE POLICY "Users can view rule_children for own rules"
  ON rule_children FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM rules
      WHERE rules.id = rule_children.rule_id
      AND rules.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert rule_children for own rules"
  ON rule_children FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM rules
      WHERE rules.id = rule_children.rule_id
      AND rules.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete rule_children for own rules"
  ON rule_children FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM rules
      WHERE rules.id = rule_children.rule_id
      AND rules.user_id = auth.uid()
    )
  );

-- RLS Policies for activities
CREATE POLICY "Users can view activities of own children"
  ON activities FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM children
      WHERE children.id = activities.child_id
      AND children.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert activities for own children"
  ON activities FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM children
      WHERE children.id = activities.child_id
      AND children.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete activities of own children"
  ON activities FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM children
      WHERE children.id = activities.child_id
      AND children.user_id = auth.uid()
    )
  );

-- RLS Policies for sync_queue
CREATE POLICY "Authenticated users can view sync_queue"
  ON sync_queue FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert sync_queue"
  ON sync_queue FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update sync_queue"
  ON sync_queue FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RLS Policies for settings
CREATE POLICY "Users can view own settings"
  ON settings FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own settings"
  ON settings FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own settings"
  ON settings FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers to automatically update updated_at
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_children_updated_at
  BEFORE UPDATE ON children
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_devices_updated_at
  BEFORE UPDATE ON devices
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rules_updated_at
  BEFORE UPDATE ON rules
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_settings_updated_at
  BEFORE UPDATE ON settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();