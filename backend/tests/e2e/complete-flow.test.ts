import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';
import { sqliteService } from '../../src/services/sqlite.service.js';

describe('End-to-End Complete Flow Test', () => {
  let accessToken: string;
  let userId: string;
  const userEmail = `e2e-${Date.now()}@example.com`;

  afterAll(() => {
    sqliteService.close();
  });

  it('should complete full user journey', async () => {
    const signupRes = await request(app)
      .post('/api/auth/signup')
      .send({
        email: userEmail,
        password: 'SecurePassword123!',
        name: 'E2E Test User',
      });

    expect(signupRes.status).toBe(201);
    expect(signupRes.body.success).toBe(true);
    accessToken = signupRes.body.data.accessToken;
    userId = signupRes.body.data.user.id;

    const childRes = await request(app)
      .post('/api/children')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'Emma Test',
        birth_date: '2010-05-15',
        initials: 'ET',
        screen_time_today: 0,
        status: 'active',
      });

    expect(childRes.status).toBe(201);
    const childId = childRes.body.data.id;

    const deviceRes = await request(app)
      .post('/api/devices')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        child_id: childId,
        name: "Emma's iPhone",
        type: 'smartphone',
        status: 'online',
        battery: 87,
        ip_address: '192.168.1.105',
      });

    expect(deviceRes.status).toBe(201);
    const deviceId = deviceRes.body.data.id;

    const ruleRes = await request(app)
      .post('/api/rules')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'Block Adult Content',
        description: 'Automatically blocks adult websites',
        category: 'Content Filter',
        enabled: true,
        pattern: '*.adult.*,*.xxx,*.porn.*',
        action: 'BLOCK',
        appliedTo: [childId],
      });

    expect(ruleRes.status).toBe(201);
    const ruleId = ruleRes.body.data.id;

    const activityRes = await request(app)
      .post('/api/activities')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        child_id: childId,
        device_id: deviceId,
        domain: 'inappropriate-site.com',
        category: 'Adult Content',
        action: 'Blocked',
        type: 'blocked',
      });

    expect(activityRes.status).toBe(201);

    const activitiesListRes = await request(app)
      .get('/api/activities')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(activitiesListRes.status).toBe(200);
    expect(activitiesListRes.body.data.length).toBeGreaterThan(0);

    const statsChildrenRes = await request(app)
      .get('/api/children')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(statsChildrenRes.body.data).toHaveLength(1);

    const statsDevicesRes = await request(app)
      .get('/api/devices')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(statsDevicesRes.body.data).toHaveLength(1);

    const statsRulesRes = await request(app)
      .get('/api/rules')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(statsRulesRes.body.data).toHaveLength(1);

    const settingsGetRes = await request(app)
      .get('/api/settings')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(settingsGetRes.status).toBe(200);
    expect(settingsGetRes.body.data).toHaveProperty('proxy_address');

    const settingsUpdateRes = await request(app)
      .put('/api/settings')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        content_block_alerts: true,
        time_limit_warnings: true,
      });

    expect(settingsUpdateRes.status).toBe(200);

    const toggleRuleRes = await request(app)
      .patch(`/api/rules/${ruleId}/toggle`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(toggleRuleRes.status).toBe(200);
    expect(toggleRuleRes.body.data.enabled).toBe(false);

    const deleteDeviceRes = await request(app)
      .delete(`/api/devices/${deviceId}`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(deleteDeviceRes.status).toBe(200);

    const deleteRuleRes = await request(app)
      .delete(`/api/rules/${ruleId}`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(deleteRuleRes.status).toBe(200);

    const deleteChildRes = await request(app)
      .delete(`/api/children/${childId}`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(deleteChildRes.status).toBe(200);

    const finalChildrenRes = await request(app)
      .get('/api/children')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(finalChildrenRes.body.data).toHaveLength(0);
  });

  it('should handle authentication flow correctly', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: userEmail,
        password: 'SecurePassword123!',
      });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data).toHaveProperty('accessToken');
    expect(loginRes.body.data).toHaveProperty('refreshToken');

    const newAccessToken = loginRes.body.data.accessToken;

    const protectedRes = await request(app)
      .get('/api/children')
      .set('Authorization', `Bearer ${newAccessToken}`);

    expect(protectedRes.status).toBe(200);

    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${newAccessToken}`);

    expect(logoutRes.status).toBe(200);
  });

  it('should properly handle error scenarios', async () => {
    const unauthorizedRes = await request(app).get('/api/children');
    expect(unauthorizedRes.status).toBe(401);

    const notFoundRes = await request(app)
      .get('/api/nonexistent')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(notFoundRes.status).toBe(404);

    const invalidDataRes = await request(app)
      .post('/api/children')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ invalid: 'data' });
    expect(invalidDataRes.status).toBeGreaterThanOrEqual(400);
  });
});
