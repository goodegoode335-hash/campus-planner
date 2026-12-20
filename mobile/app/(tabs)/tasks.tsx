import React, { useState, useCallback } from 'react';
import { View, FlatList, Pressable, Text, StyleSheet } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Priority, StatusFilter, Task } from '../../src/types/task';
import { fetchTasks } from '../../src/services/api';
import { FilterBar } from '../../src/components/FilterBar';
import { TaskCard } from '../../src/components/TaskCard';
import { StateView } from '../../src/components/StateView';

export default function TasksScreen() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [priority, setPriority] = useState<Priority | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchTasks({ search, status, priority });
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur réseau');
    } finally {
      setLoading(false);
    }
  }, [search, status, priority]);

  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, [loadTasks])
  );

  return (
    <View style={styles.container}>
      <FilterBar
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        priority={priority}
        onPriorityChange={setPriority}
      />

      {loading || error || tasks.length === 0 ? (
        <StateView
          loading={loading}
          error={error}
          empty={!loading && !error && tasks.length === 0}
          emptyMessage="Aucune tâche ne correspond à vos critères."
          onRetry={loadTasks}
        />
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TaskCard task={item} onPress={() => router.push(`/task/${item.id}`)} />
          )}
          contentContainerStyle={{ paddingBottom: 80 }}
        />
      )}

      <Pressable style={styles.fab} onPress={() => router.push('/task/form')}>
        <Text style={styles.fabText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9', padding: 16 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1E3A8A',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  fabText: { color: '#FFFFFF', fontSize: 28, fontWeight: 'bold', lineHeight: 30 },
});