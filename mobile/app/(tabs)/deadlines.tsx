import React, { useState, useCallback } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Task } from '../../src/types/task';
import { fetchTasks } from '../../src/services/api';
import { sortTasksByDeadline } from '../../src/utils/taskHelpers';
import { TaskCard } from '../../src/components/TaskCard';
import { StateView } from '../../src/components/StateView';

export default function DeadlinesScreen() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchTasks({ status: 'todo' });
      setTasks(sortTasksByDeadline(data));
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

  if (loading || error || tasks.length === 0) {
    return (
      <StateView
        loading={loading}
        error={error}
        empty={!loading && !error && tasks.length === 0}
        emptyMessage="Aucune échéance en attente."
        onRetry={loadData}
      />
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskCard task={item} onPress={() => router.push(`/task/${item.id}`)} />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9', padding: 16 },
});