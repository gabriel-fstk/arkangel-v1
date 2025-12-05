import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://192.168.1.100:4000/api';

class ApiService {
  private baseUrl: string;
  private accessToken: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
    this.loadToken();
  }

  private async loadToken() {
    try {
      this.accessToken = await AsyncStorage.getItem('access_token');
    } catch (error) {
      console.error('Failed to load token:', error);
    }
  }

  private async saveToken(token: string) {
    try {
      this.accessToken = token;
      await AsyncStorage.setItem('access_token', token);
    } catch (error) {
      console.error('Failed to save token:', error);
    }
  }

  private async clearToken() {
    try {
      this.accessToken = null;
      await AsyncStorage.removeItem('access_token');
    } catch (error) {
      console.error('Failed to clear token:', error);
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.accessToken) {
      headers.Authorization = `Bearer ${this.accessToken}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        if (response.status === 401) {
          await this.clearToken();
          throw new Error('Unauthorized');
        }
        const error = await response.json();
        throw new Error(error.message || 'Request failed');
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  async signup(email: string, password: string, name: string) {
    const response = await this.request<{ accessToken: string }>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
    await this.saveToken(response.accessToken);
    return response;
  }

  async login(email: string, password: string) {
    const response = await this.request<{ accessToken: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    await this.saveToken(response.accessToken);
    return response;
  }

  async logout() {
    await this.clearToken();
  }

  async getChildren() {
    return this.request('/children', { method: 'GET' });
  }

  async createChild(data: any) {
    return this.request('/children', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateChild(id: string, data: any) {
    return this.request(`/children/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteChild(id: string) {
    return this.request(`/children/${id}`, { method: 'DELETE' });
  }

  async getDevices() {
    return this.request('/devices', { method: 'GET' });
  }

  async createDevice(data: any) {
    return this.request('/devices', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async deleteDevice(id: string) {
    return this.request(`/devices/${id}`, { method: 'DELETE' });
  }

  async getRules() {
    return this.request('/rules', { method: 'GET' });
  }

  async createRule(data: any) {
    return this.request('/rules', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async toggleRule(id: string) {
    return this.request(`/rules/${id}/toggle`, { method: 'PUT' });
  }

  async deleteRule(id: string) {
    return this.request(`/rules/${id}`, { method: 'DELETE' });
  }

  async getActivities(filters?: any) {
    const query = filters ? `?${new URLSearchParams(filters).toString()}` : '';
    return this.request(`/activities${query}`, { method: 'GET' });
  }

  async getSettings() {
    return this.request('/settings', { method: 'GET' });
  }

  async updateSettings(data: any) {
    return this.request('/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }
}

export const api = new ApiService(API_URL);
