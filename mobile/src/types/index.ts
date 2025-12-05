export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Child {
  id: string;
  name: string;
  birth_date: string;
  initials: string;
  screen_time_today: number;
  status: string;
}

export interface Device {
  id: string;
  child_id: string;
  name: string;
  type: string;
  status: string;
  battery: number;
  ip_address: string;
}

export interface Rule {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  category: string;
  enabled: boolean;
  pattern?: string;
  action: string;
  schedule_start_time?: string;
  schedule_end_time?: string;
  schedule_days?: string[];
}

export interface Activity {
  id: string;
  child_id: string;
  device_id: string;
  domain: string;
  category: string;
  action: string;
  type: string;
}
