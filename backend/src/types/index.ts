export interface User {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface Child {
  id: string;
  user_id: string;
  name: string;
  birth_date: string;
  initials: string;
  screen_time_today: number;
  status: 'active' | 'warning' | 'blocked';
  created_at: string;
  updated_at: string;
}

export interface Device {
  id: string;
  child_id: string;
  name: string;
  type: 'smartphone' | 'tablet' | 'desktop';
  status: 'online' | 'offline';
  battery: number | null;
  last_seen: string;
  ip_address: string;
  created_at: string;
  updated_at: string;
}

export interface Rule {
  id: string;
  user_id: string;
  name: string;
  description: string;
  category: 'Content Filter' | 'Time Limit' | 'App Control';
  enabled: boolean;
  pattern: string | null;
  action: 'BLOCK' | 'ALLOW' | 'WARN';
  schedule_start_time: string | null;
  schedule_end_time: string | null;
  schedule_days: string[] | null;
  created_at: string;
  updated_at: string;
}

export interface RuleChild {
  rule_id: string;
  child_id: string;
}

export interface Activity {
  id: string;
  child_id: string;
  device_id: string;
  domain: string;
  category: string;
  action: string;
  type: 'blocked' | 'warning' | 'allowed';
  timestamp: string;
  created_at: string;
}

export interface SyncQueueItem {
  id: string;
  type: string;
  data: string;
  status: 'pending' | 'completed' | 'failed';
  error_message: string | null;
  created_at: string;
  processed_at: string | null;
}

export interface Settings {
  id: string;
  user_id: string;
  email_notifications: boolean;
  content_block_alerts: boolean;
  time_limit_warnings: boolean;
  daily_summary: boolean;
  two_factor_enabled: boolean;
  device_authorization: boolean;
  activity_logging: boolean;
  analytics: boolean;
  proxy_address: string;
  api_endpoint: string;
  created_at: string;
  updated_at: string;
}

export interface FilterCheckResult {
  domain: string;
  category: string;
  action: 'BLOCK' | 'ALLOW' | 'WARN';
  reason: string;
  rule_id?: string;
}

export interface ProxyRequest {
  domain: string;
  url: string;
  method: string;
  headers: Record<string, string>;
  timestamp: string;
}

export interface AuthTokenPayload {
  userId: string;
  email: string;
}
