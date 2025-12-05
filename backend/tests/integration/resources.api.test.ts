import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';

describe('Resources API Integration Tests', () => {
  let accessToken: string;
  let childId: string;
  let deviceId: string;
  let ruleId: string;

  beforeAll(async () => {
    const signupRes = await request(app)
      .post('/api/auth/signup')
      .send({
        email: `resources-test-${Date.now()}@example.com`,
        password: 'Test123!@#',
        name: 'Resources Test User',
      });

    accessToken = signupRes.body.data.accessToken;
  });

  describe('Children API', () => {
    it('should create a child', async () => {
      const response = await request(app)
        .post('/api/children')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: 'Test Child',
          birth_date: '2010-01-01',
          initials: 'TC',
          screen_time_today: 0,
          status: 'active',
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.name).toBe('Test Child');

      childId = response.body.data.id;
    });

    it('should reject child creation with missing fields', async () => {
      const response = await request(app)
        .post('/api/children')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ name: 'Incomplete' });
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject child creation without auth', async () => {
      const response = await request(app)
        .post('/api/children')
        .send({ name: 'NoAuth', birth_date: '2010-01-01', initials: 'NA', screen_time_today: 0, status: 'active' });
      expect(response.status).toBe(401);
    });

    it('should get all children', async () => {
      const response = await request(app)
        .get('/api/children')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    it('should update a child', async () => {
      const response = await request(app)
        .put(`/api/children/${childId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ name: 'Updated Child Name' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('Updated Child Name');
    });
  });

  describe('Devices API', () => {
    it('should create a device', async () => {
      const response = await request(app)
        .post('/api/devices')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          child_id: childId,
          name: 'Test iPhone',
          type: 'smartphone',
          status: 'online',
          battery: 85,
          ip_address: '192.168.1.100',
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');

      deviceId = response.body.data.id;
    });

    it('should reject device creation with missing fields', async () => {
      const response = await request(app)
        .post('/api/devices')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ name: 'NoChildId' });
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject device creation without auth', async () => {
      const response = await request(app)
        .post('/api/devices')
        .send({ child_id: childId, name: 'NoAuth', type: 'smartphone', status: 'online', battery: 80, ip_address: '1.1.1.1' });
      expect(response.status).toBe(401);
    });

    it('should get all devices', async () => {
      const response = await request(app)
        .get('/api/devices')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('Rules API', () => {
    it('should create a rule', async () => {
      const response = await request(app)
        .post('/api/rules')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: 'Block Social Media',
          description: 'Block all social media sites',
          category: 'Content Filter',
          enabled: true,
          pattern: '*.facebook.*,*.instagram.*',
          action: 'BLOCK',
          appliedTo: [childId],
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');

      ruleId = response.body.data.id;
    });

    it('should reject rule creation with missing fields', async () => {
      const response = await request(app)
        .post('/api/rules')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ name: 'NoAction' });
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject rule creation without auth', async () => {
      const response = await request(app)
        .post('/api/rules')
        .send({ name: 'NoAuth', description: 'desc', category: 'Content Filter', enabled: true, action: 'BLOCK', appliedTo: [childId] });
      expect(response.status).toBe(401);
    });

    it('should get all rules', async () => {
      const response = await request(app)
        .get('/api/rules')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should toggle rule status', async () => {
      const response = await request(app)
        .patch(`/api/rules/${ruleId}/toggle`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('Activities API', () => {
    it('should create an activity', async () => {
      const response = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          child_id: childId,
          device_id: deviceId,
          domain: 'example.com',
          category: 'Test',
          action: 'Allowed',
          type: 'allowed',
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });

    it('should reject activity creation with missing fields', async () => {
      const response = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ child_id: childId });
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject activity creation without auth', async () => {
      const response = await request(app)
        .post('/api/activities')
        .send({ child_id: childId, device_id: deviceId, domain: 'fail.com', category: 'Test', action: 'Allowed', type: 'allowed' });
      expect(response.status).toBe(401);
    });

    it('should get all activities', async () => {
      const response = await request(app)
        .get('/api/activities')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should filter activities by child', async () => {
      const response = await request(app)
        .get(`/api/activities?childId=${childId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('Settings API', () => {
    it('should get user settings', async () => {
      const response = await request(app)
        .get('/api/settings')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('email_notifications');
    });

    it('should reject get settings without auth', async () => {
      const response = await request(app)
        .get('/api/settings');
      expect(response.status).toBe(401);
    });

    it('should update settings', async () => {
      const response = await request(app)
        .put('/api/settings')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          email_notifications: false,
          proxy_address: 'localhost:9999',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.email_notifications).toBe(false);
    });

    it('should reject update settings with invalid payload', async () => {
      const response = await request(app)
        .put('/api/settings')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ email_notifications: 'not-a-boolean' });
      expect(response.status).toBe(400);
    });

    it('should reject update settings without auth', async () => {
      const response = await request(app)
        .put('/api/settings')
        .send({ email_notifications: false });
      expect(response.status).toBe(401);
    });
  });

  describe('Cleanup', () => {
    it('should delete device', async () => {
      const response = await request(app)
        .delete(`/api/devices/${deviceId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should delete rule', async () => {
      const response = await request(app)
        .delete(`/api/rules/${ruleId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should delete child', async () => {
      const response = await request(app)
        .delete(`/api/children/${childId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});
