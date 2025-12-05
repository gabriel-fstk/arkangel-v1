import { describe, it, expect, beforeEach } from 'vitest';
import { FilterService } from '../../src/services/filter.service.js';

describe('FilterService', () => {
  let filterService: FilterService;

  beforeEach(() => {
    filterService = new FilterService();
  });

  describe('checkDomain', () => {
    it('should block domains in blacklist', async () => {
      const result = await filterService.checkDomain('www.porn.com');
      expect(result.action).toBe('BLOCK');
      expect(result.category).toBe('adult');
    });

    it('should allow domains in whitelist', async () => {
      const result = await filterService.checkDomain('www.google.com');
      expect(result.action).toBe('ALLOW');
      expect(result.category).toBe('Safe Content');
    });

    it('should block adult content', async () => {
      const result = await filterService.checkDomain('example-adult.com');
      expect(result.action).toBe('BLOCK');
      expect(result.category).toBe('adult');
    });

    it('should warn for social media sites', async () => {
      const result = await filterService.checkDomain('www.facebook.com');
      expect(result.action).toBe('WARN');
      expect(result.category).toBe('social');
    });

    it('should allow uncategorized safe domains', async () => {
      const result = await filterService.checkDomain('example.com');
      expect(result.action).toBe('ALLOW');
      expect(result.category).toBe('Uncategorized');
    });
  });

  describe('addToBlacklist', () => {
    it('should add domain to blacklist', async () => {
      await filterService.addToBlacklist('test.com');
      const result = await filterService.checkDomain('test.com');
      expect(result.action).toBe('BLOCK');
    });
  });

  describe('addToWhitelist', () => {
    it('should add domain to whitelist', async () => {
      await filterService.addToWhitelist('safe-site.com');
      const result = await filterService.checkDomain('safe-site.com');
      expect(result.action).toBe('ALLOW');
    });
  });

  describe('getCategories', () => {
    it('should return all available categories', () => {
      const categories = filterService.getCategories();
      expect(categories).toContain('adult');
      expect(categories).toContain('gambling');
      expect(categories).toContain('social');
      expect(categories).toContain('gaming');
    });
  });
});
