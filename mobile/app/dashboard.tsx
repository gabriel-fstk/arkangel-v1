import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '../src/services/api';
import { useStore } from '../src/store/useStore';

export default function DashboardScreen() {
  const router = useRouter();
  const { children, devices, activities, loading, setChildren, setDevices, setActivities, setLoading } = useStore();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [childrenData, devicesData, activitiesData] = await Promise.all([
        api.getChildren(),
        api.getDevices(),
        api.getActivities(),
      ]);
      setChildren(childrenData);
      setDevices(devicesData);
      setActivities(activitiesData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#667eea" />
      </View>
    );
  }

  const blockedToday = activities.filter(
    a => a.type === 'blocked' && new Date(a.timestamp).toDateString() === new Date().toDateString()
  ).length;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{children.length}</Text>
            <Text style={styles.statLabel}>Children</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{devices.length}</Text>
            <Text style={styles.statLabel}>Devices</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{blockedToday}</Text>
            <Text style={styles.statLabel}>Blocked Today</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{activities.length}</Text>
            <Text style={styles.statLabel}>Total Activity</Text>
          </View>
        </View>

        <View style={styles.navigation}>
          <TouchableOpacity
            style={styles.navCard}
            onPress={() => router.push('/children')}
          >
            <Text style={styles.navIcon}>👨‍👩‍👧‍👦</Text>
            <Text style={styles.navTitle}>Children</Text>
            <Text style={styles.navSubtitle}>Manage children profiles</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navCard}
            onPress={() => router.push('/devices')}
          >
            <Text style={styles.navIcon}>📱</Text>
            <Text style={styles.navTitle}>Devices</Text>
            <Text style={styles.navSubtitle}>Monitor devices</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navCard}
            onPress={() => router.push('/rules')}
          >
            <Text style={styles.navIcon}>⚖️</Text>
            <Text style={styles.navTitle}>Rules</Text>
            <Text style={styles.navSubtitle}>Set filtering rules</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navCard}
            onPress={() => router.push('/activity')}
          >
            <Text style={styles.navIcon}>📊</Text>
            <Text style={styles.navTitle}>Activity</Text>
            <Text style={styles.navSubtitle}>View activity logs</Text>
          </TouchableOpacity>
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#667eea',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#64748b',
  },
  navigation: {
    padding: 16,
    gap: 12,
  },
  navCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  navIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  navTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  navSubtitle: {
    fontSize: 14,
    color: '#64748b',
  },
});
