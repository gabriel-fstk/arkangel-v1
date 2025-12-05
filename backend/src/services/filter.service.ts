import { sqliteService } from './sqlite.service.js';
import { FilterCheckResult } from '../types/index.js';
import { logger } from '../config/logger.js';

export class FilterService {
  private blacklist: Set<string>;
  private whitelist: Set<string>;
  private categoryPatterns: Map<string, RegExp[]>;

  constructor() {
    this.blacklist = new Set([
      'porn',
      'xxx',
      'adult',
      'gambling',
      'casino',
      'bet',
    ]);
    this.whitelist = new Set([
      'google',
      'youtube',
      'wikipedia',
      'khanacademy',
      'education',
    ]);
    this.categoryPatterns = new Map([
      [
        'adult',
        [
          /porn/i,
          /xxx/i,
          /adult/i,
          /sex/i,
        ],
      ],
      [
        'gambling',
        [/casino/i, /bet/i, /gambling/i, /poker/i],
      ],
      [
        'social',
        [
          /facebook/i,
          /instagram/i,
          /tiktok/i,
          /snapchat/i,
          /twitter/i,
        ],
      ],
      [
        'gaming',
        [/game/i, /steam/i, /roblox/i, /fortnite/i],
      ],
    ]);
  }

  async checkDomain(domain: string, childId?: string): Promise<FilterCheckResult> {

    const normalizedDomain = domain.toLowerCase();

    // Detect category first
    let matchedCategory = 'Uncategorized';
    for (const [category, patterns] of this.categoryPatterns) {
      for (const pattern of patterns) {
        if (pattern.test(normalizedDomain)) {
          matchedCategory = category;
          break;
        }
      }
      if (matchedCategory !== 'Uncategorized') break;
    }

    for (const keyword of this.blacklist) {
      if (normalizedDomain.includes(keyword)) {
        logger.info(`Domain blocked by blacklist: ${domain}`);
        return {
          domain,
          category: matchedCategory !== 'Uncategorized' ? matchedCategory : 'Blocked Content',
          action: 'BLOCK',
          reason: 'Domain matches blacklist pattern',
        };
      }
    }

    for (const keyword of this.whitelist) {
      if (normalizedDomain.includes(keyword)) {
        return {
          domain,
          category: 'Safe Content',
          action: 'ALLOW',
          reason: 'Domain in whitelist',
        };
      }
    }



    if (childId) {
      const ruleMatch = await this.checkRules(normalizedDomain, childId);
      if (ruleMatch) {
        return ruleMatch;
      }
    }

    if (matchedCategory === 'adult' || matchedCategory === 'gambling') {
      return {
        domain,
        category: matchedCategory,
        action: 'BLOCK',
        reason: 'Content category restricted',
      };
    }

    if (matchedCategory === 'social' || matchedCategory === 'gaming') {
      return {
        domain,
        category: matchedCategory,
        action: 'WARN',
        reason: 'Content may require supervision',
      };
    }

    return {
      domain,
      category: matchedCategory,
      action: 'ALLOW',
      reason: 'No restriction rules matched',
    };
  }

  private async checkRules(
    domain: string,
    childId: string
  ): Promise<FilterCheckResult | null> {
    const rules = await sqliteService.all<any>(`
      SELECT r.*, rc.child_id
      FROM rules r
      INNER JOIN rule_children rc ON r.id = rc.rule_id
      WHERE rc.child_id = ? AND r.enabled = 1 AND r.pattern IS NOT NULL
    `, [childId]);

    for (const rule of rules) {
      if (!rule.pattern) continue;

      const patterns = rule.pattern.split(',').map((p: string) => p.trim());

      for (const pattern of patterns) {
        const regexPattern = pattern
          .replace(/\*/g, '.*')
          .replace(/\./g, '\\.');
        const regex = new RegExp(regexPattern, 'i');

        if (regex.test(domain)) {
          return {
            domain,
            category: rule.category,
            action: rule.action,
            reason: `Matched rule: ${rule.name}`,
            rule_id: rule.id,
          };
        }
      }
    }

    return null;
  }

  async addToBlacklist(domain: string) {
    this.blacklist.add(domain.toLowerCase());
    logger.info(`Added ${domain} to blacklist`);
  }

  async addToWhitelist(domain: string) {
    this.whitelist.add(domain.toLowerCase());
    logger.info(`Added ${domain} to whitelist`);
  }

  getCategories() {
    return Array.from(this.categoryPatterns.keys());
  }
}

export const filterService = new FilterService();
