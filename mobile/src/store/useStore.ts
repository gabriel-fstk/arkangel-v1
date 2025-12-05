import { create } from 'zustand';

interface Child {
  id: string;
  name: string;
  birth_date: string;
  initials: string;
  screen_time_today: number;
  status: string;
}

interface Device {
  id: string;
  child_id: string;
  name: string;
  type: string;
  status: string;
  battery: number;
  ip_address: string;
}

interface Rule {
  id: string;
  name: string;
  description: string;
  category: string;
  enabled: boolean;
  pattern?: string;
  action: string;
  appliedTo: string[];
}

interface Activity {
  id: string;
  child_id: string;
  device_id: string;
  domain: string;
  category: string;
  action: string;
  type: string;
  timestamp: string;
}

interface StoreState {
  isAuthenticated: boolean;
  children: Child[];
  devices: Device[];
  rules: Rule[];
  activities: Activity[];
  loading: boolean;
  error: string | null;

  setAuthenticated: (value: boolean) => void;
  setChildren: (children: Child[]) => void;
  setDevices: (devices: Device[]) => void;
  setRules: (rules: Rule[]) => void;
  setActivities: (activities: Activity[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useStore = create<StoreState>((set) => ({
  isAuthenticated: false,
  children: [],
  devices: [],
  rules: [],
  activities: [],
  loading: false,
  error: null,

  setAuthenticated: (value) => set({ isAuthenticated: value }),
  setChildren: (children) => set({ children }),
  setDevices: (devices) => set({ devices }),
  setRules: (rules) => set({ rules }),
  setActivities: (activities) => set({ activities }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  reset: () => set({
    isAuthenticated: false,
    children: [],
    devices: [],
    rules: [],
    activities: [],
    loading: false,
    error: null,
  }),
}));
