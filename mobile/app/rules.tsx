import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { api } from '../src/services/api';
import { useStore } from '../src/store/useStore';

export default function RulesScreen() {
  const { rules, setRules, loading, setLoading } = useStore();

  useEffect(() => {
    loadRules();
  }, []);

  const loadRules = async () => {
    setLoading(true);
    try {
      const data = await api.getRules();
      setRules(data);
    } catch (error) {
      console.error('Failed to load rules:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleRule = async (ruleId: string) => {
    try {
      await api.toggleRule(ruleId);
      loadRules();
    } catch (error) {
      console.error('Failed to toggle rule:', error);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'adult':
        return '🔞';
      case 'social_media':
        return '📱';
      case 'gaming':
        return '🎮';
      case 'streaming':
        return '📺';
      case 'shopping':
        return '🛒';
      default:
        return '🌐';
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'BLOCK':
        return '#ef4444';
      case 'WARN':
        return '#f59e0b';
      case 'ALLOW':
        return '#10b981';
      default:
        return '#64748b';
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#667eea" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.content}>
          {rules.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>⚖️</Text>
              <Text style={styles.emptyText}>No rules configured</Text>
            </View>
          ) : (
            rules.map((rule) => (
              <View key={rule.id} style={styles.ruleCard}>
                <View style={styles.ruleHeader}>
                  <Text style={styles.categoryIcon}>
                    {getCategoryIcon(rule.category)}
                  </Text>
                  <View style={styles.ruleInfo}>
                    <Text style={styles.ruleName}>{rule.name}</Text>
                    {rule.description && (
                      <Text style={styles.ruleDescription}>
                        {rule.description}
                      </Text>
                    )}
                  </View>
                  <Switch
                    value={rule.enabled}
                    onValueChange={() => handleToggleRule(rule.id)}
                    trackColor={{ false: '#cbd5e1', true: '#667eea' }}
                    thumbColor="#fff"
                  />
                </View>

                <View style={styles.ruleDetails}>
                  <View
                    style={[
                      styles.actionBadge,
                      { backgroundColor: getActionColor(rule.action) },
                    ]}
                  >
                    <Text style={styles.actionText}>{rule.action}</Text>
                  </View>
                  <Text style={styles.categoryText}>
                    {rule.category.replace('_', ' ')}
                  </Text>
                </View>

                {rule.appliedTo && rule.appliedTo.length > 0 && (
                  <View style={styles.appliedTo}>
                    <Text style={styles.appliedToLabel}>
                      Applied to {rule.appliedTo.length} children
                    </Text>
                  </View>
                )}
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 16,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#64748b',
  },
  ruleCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  ruleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  ruleInfo: {
    flex: 1,
  },
  ruleName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 2,
  },
  ruleDescription: {
    fontSize: 14,
    color: '#64748b',
  },
  ruleDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  actionBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  actionText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  categoryText: {
    fontSize: 14,
    color: '#64748b',
    textTransform: 'capitalize',
  },
  appliedTo: {
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 8,
  },
  appliedToLabel: {
    fontSize: 12,
    color: '#64748b',
  },
});
