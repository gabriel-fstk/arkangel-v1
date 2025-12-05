import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '@/lib/api';

export interface Child {
  id: string;
  name: string;
  age: number;
  birthDate: string;
  devices: string[];
  activeRules: string[];
  screenTimeToday: number; // minutes
  status: 'active' | 'warning' | 'blocked';
  initials: string;
}

export interface Device {
  id: string;
  name: string;
  type: 'smartphone' | 'tablet' | 'desktop';
  child_id: string; // Foreign key to child
  status: 'online' | 'offline';
  battery: number | null;
  last_seen: string; // Last seen timestamp
  ip_address: string; // Device IP address
}

export interface Rule {
  id: string;
  name: string;
  description: string;
  category: 'Content Filter' | 'Time Limit' | 'App Control';
  appliedTo: string[];
  enabled: boolean;
  pattern?: string;
  action: 'BLOCK' | 'ALLOW' | 'WARN';
  schedule?: {
    startTime?: string;
    endTime?: string;
    days?: string[];
  };
}

export interface Activity {
  id: string;
  timestamp: string;
  childId: string;
  deviceId: string;
  domain: string;
  category: string;
  action: string;
  type: 'blocked' | 'warning' | 'allowed';
}

export interface Settings {
  emailNotifications: boolean;
  contentBlockAlerts: boolean;
  timeLimitWarnings: boolean;
  dailySummary: boolean;
  twoFactorEnabled: boolean;
  deviceAuthorization: boolean;
  activityLogging: boolean;
  analytics: boolean;
  proxyAddress: string;
  apiEndpoint: string;
}

interface ArkangelStore {
  children: Child[];
  devices: Device[];
  rules: Rule[];
  activities: Activity[];
  settings: Settings;
  
  // Children actions (API)
  addChild: (child: Omit<Child, 'id'>) => Promise<void>;
  updateChild: (id: string, updates: Partial<Child>) => Promise<void>;
  deleteChild: (id: string) => Promise<void>;
  refreshChildren: () => Promise<void>;

  // Device actions (API)
  addDevice: (device: Omit<Device, 'id'>) => Promise<void>;
  updateDevice: (id: string, updates: Partial<Device>) => Promise<void>;
  deleteDevice: (id: string) => Promise<void>;
  refreshDevices: () => Promise<void>;

  // Rule actions (API)
  addRule: (rule: Omit<Rule, 'id'>) => Promise<void>;
  updateRule: (id: string, updates: Partial<Rule>) => Promise<void>;
  deleteRule: (id: string) => Promise<void>;
  toggleRule: (id: string) => Promise<void>;
  refreshRules: () => Promise<void>;

  // Activity actions (API)
  addActivity: (activity: Omit<Activity, 'id' | 'timestamp'>) => Promise<void>;
  clearActivities: () => void;
  refreshActivities: () => Promise<void>;

  // Settings actions
  updateSettings: (updates: Partial<Settings>) => void;
  
  // Stats
  getStats: () => {
    totalChildren: number;
    activeDevices: number;
    blockedToday: number;
    activeAlerts: number;
  };
}


// Estado inicial vazio para integração real com API
const initialChildren: Child[] = [];
const initialDevices: Device[] = [];
const initialRules: Rule[] = [];
const initialActivities: Activity[] = [];

export const useArkangelStore = create<ArkangelStore>()(
  persist<ArkangelStore>(
    (set, get) => ({
      children: initialChildren,
      devices: initialDevices,
      rules: initialRules,
      activities: initialActivities,
      settings: {
        emailNotifications: true,
        contentBlockAlerts: true,
        timeLimitWarnings: true,
        dailySummary: false,
        twoFactorEnabled: false,
        deviceAuthorization: true,
        activityLogging: true,
        analytics: true,
        proxyAddress: 'localhost:8888',
        apiEndpoint: 'http://localhost:4000',
      },

      // Children actions (API)
      addChild: async (child) => {
        // Mapeia os campos do frontend para o formato esperado pelo backend
        const payload = {
          name: child.name,
          birth_date: child.birthDate, // converte para snake_case
          initials: child.initials,
          screen_time_today: child.screenTimeToday,
          status: child.status,
        };
        await api.post('/children', payload);
        // Após adicionar, busca todas as crianças do backend
        await get().refreshChildren();
      },
      updateChild: async (id, updates) => {
        const res = await api.put(`/children/${id}`, updates);
        set((state) => ({ children: state.children.map((c) => c.id === id ? res.data.data : c) }));
      },
      deleteChild: async (id) => {
        await api.delete(`/children/${id}`);
        set((state) => ({ children: state.children.filter((c) => c.id !== id) }));
      },
      refreshChildren: async () => {
        try {
          const res = await api.get('/children');
          let childrenArr = [];
          if (Array.isArray(res.data)) {
            childrenArr = res.data;
          } else if (res.data && Array.isArray(res.data.data)) {
            childrenArr = res.data.data;
          }
          // Add age property to each child
          const addAge = (child: any) => {
            if (!child.birthDate && !child.birth_date) return { ...child, age: undefined };
            const birth = new Date(child.birthDate || child.birth_date);
            const today = new Date();
            let age = today.getFullYear() - birth.getFullYear();
            const m = today.getMonth() - birth.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
              age--;
            }
            return { ...child, age };
          };
          set({ children: childrenArr.map(addAge) });
        } catch (err) {
          console.error('refreshChildren: erro ao buscar children', err);
        }
      },
      // Device actions (API)
      addDevice: async (device) => {
        const res = await api.post('/devices', device);
        set((state) => ({ devices: [...state.devices, res.data.data] }));
      },
      updateDevice: async (id, updates) => {
        const res = await api.put(`/devices/${id}`, updates);
        set((state) => ({ devices: state.devices.map((d) => d.id === id ? res.data.data : d) }));
      },
      deleteDevice: async (id) => {
        await api.delete(`/devices/${id}`);
        set((state) => ({ devices: state.devices.filter((d) => d.id !== id) }));
      },
      refreshDevices: async () => {
        try {
          const res = await api.get('/devices');
          console.log(res);
          let devicesArr = [];
          if (Array.isArray(res.data)) {
            devicesArr = res.data;
          } else if (res.data && Array.isArray(res.data.data)) {
            devicesArr = res.data.data;
          }
          set({ devices: devicesArr });
        } catch (err) {
          console.error('refreshDevices: erro ao buscar devices', err);
        }
      },
      // Rule actions (API)
      addRule: async (rule) => {
        const res = await api.post('/rules', rule);
        set((state) => ({ rules: [...state.rules, res.data.data] }));
      },
      updateRule: async (id, updates) => {
        const res = await api.put(`/rules/${id}`, updates);
        set((state) => ({ rules: state.rules.map((r) => r.id === id ? res.data.data : r) }));
      },
      deleteRule: async (id) => {
        await api.delete(`/rules/${id}`);
        set((state) => ({ rules: state.rules.filter((r) => r.id !== id) }));
      },
      toggleRule: async (id) => {
        const res = await api.patch(`/rules/${id}/toggle`);
        set((state) => ({ rules: state.rules.map((r) => r.id === id ? res.data.data : r) }));
      },  
      refreshRules: async () => {
        try {
          const res = await api.get('/rules');
          let rulesArr = [];
          if (Array.isArray(res.data)) {
            rulesArr = res.data;
          } else if (res.data && Array.isArray(res.data.data)) {
            rulesArr = res.data.data;
          }
          set({ rules: rulesArr });
        } catch (err) {
          console.error('refreshRules: erro ao buscar rules', err);
        }
      },
      // Activity actions (API)
      addActivity: async (activity) => {
        const res = await api.post('/activities', activity);
        set((state) => ({ activities: [...state.activities, res.data.data] }));
      },
      clearActivities: () => set({ activities: [] }),
      refreshActivities: async () => {
        try {
          const res = await api.get('/activities');
          let activitiesArr = [];
          if (Array.isArray(res.data)) {
            activitiesArr = res.data;
          } else if (res.data && Array.isArray(res.data.data)) {
            activitiesArr = res.data.data;
          }
          set({ activities: activitiesArr });
        } catch (err) {
          console.error('refreshActivities: erro ao buscar activities', err);
        }
      },
      // Settings actions
      updateSettings: (updates) =>
        set((state) => ({
          settings: { ...state.settings, ...updates },
        })),

      // Stats
      getStats: () => {
        const state = get();
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const blockedToday = state.activities.filter(
          (a) => a.type === 'blocked' && new Date(a.timestamp) >= today
        ).length;

        const activeAlerts = state.activities.filter(
          (a) => (a.type === 'blocked' || a.type === 'warning') && 
                 new Date(a.timestamp) > new Date(Date.now() - 24 * 60 * 60 * 1000)
        ).length;

        return {
          totalChildren: state.children.length,
          activeDevices: state.devices.filter((d) => d.status === 'online').length,
          blockedToday,
          activeAlerts,
        };
      },
    }),
    {
      name: 'arkangel-storage',
    }
  )
);
