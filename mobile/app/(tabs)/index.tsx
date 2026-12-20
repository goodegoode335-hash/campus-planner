import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Task } from '../../src/types/task';
import { fetchTasks } from '../../src/services/api';
import { computeTaskStats, sortTasksByDeadline } from '../../src/utils/taskHelpers';
import { StatCard } from '../../src/components/StatCard';
import { TaskCard } from '../../src/components/TaskCard';
import { StateView } from '../../src/components/StateView';

export default function HomeScreen() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchTasks();
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur réseau');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  if (loading || error) {
    return <StateView loading={loading} error={error} onRetry={loadData} />;
  }

  const stats = computeTaskStats(tasks);
  const upcoming = sortTasksByDeadline(tasks.filter((t) => !t.completed)).slice(0, 3);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Tableau de bord</Text>
      <Text style={styles.sub}>Votre organisation universitaire</Text>

      <View style={styles.progressCard}>
        <Text style={styles.progressLabel}>Progression globale</Text>
        <Text style={styles.progressValue}>{stats.progressRate.toFixed(1).replace('.', ',')}%</Text>
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${Math.min(stats.progressRate, 100)}%` }]} />
        </View>
        <Text style={styles.progressHint}>
          {stats.completed} tâches terminées sur {stats.total}
        </Text>
      </View>

      <View style={styles.statsRow}>
        <StatCard label="Total" value={stats.total} color="#1E3A8A" />
        <StatCard label="À faire" value={stats.remaining} color="#0F766E" />
        <StatCard label="En retard" value={stats.overdue} color="#DC2626" />
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Prochaines échéances</Text>
        <Pressable onPress={() => router.push('/(tabs)/tasks')}>
          <Text style={styles.link}>Voir tout</Text>
        </Pressable>
      </View>

      {upcoming.length === 0 ? (
        <Text style={styles.emptyText}>Toutes vos tâches sont terminées !</Text>
      ) : (
        upcoming.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onPress={() => router.push(`/task/${task.id}`)}
          />
        ))
      )}

      <Pressable style={styles.addBtn} onPress={() => router.push('/task/form')}>
        <Text style={styles.addBtnText}>+ Nouvelle tâche</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  content: { padding: 16, paddingBottom: 32 },
  heading: { fontSize: 24, fontWeight: 'bold', color: '#0F172A' },
  sub: { fontSize: 14, color: '#64748B', marginBottom: 16 },
  progressCard: {
    backgroundColor: '#1E3A8A',
    borderRadius: 14,
    padding: 18,
    marginBottom: 16,
  },
  progressLabel: { color: '#BFDBFE', fontSize: 13 },
  progressValue: { color: '#FFFFFF', fontSize: 32, fontWeight: 'bold', marginVertical: 4 },
  progressBarBg: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 4,
    overflow: 'hidden',
    marginVertical: 8,
  },
  progressBarFill: { height: '100%', backgroundColor: '#38BDF8', borderRadius: 4 },
  progressHint: { color: '#E2E8F0', fontSize: 12 },
  statsRow: { flexDirection: 'row', marginBottom: 20, marginHorizontal: -4 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A' },
  link: { color: '#1E3A8A', fontWeight: '600', fontSize: 14 },
  emptyText: { color: '#64748B', textAlign: 'center', marginVertical: 16 },
  addBtn: {
    marginTop: 12,
    backgroundColor: '#1E3A8A',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  addBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});