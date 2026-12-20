import React, { useState, useCallback } from 'react';
import { View, Text, Pressable, Alert, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { Task } from '../../src/types/task';
import { fetchTaskById, updateTask, deleteTask } from '../../src/services/api';
import { isTaskOverdue } from '../../src/utils/taskHelpers';
import { StateView } from '../../src/components/StateView';

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTask = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const data = await fetchTaskById(id);
      setTask(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur réseau');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      loadTask();
    }, [loadTask])
  );

  const handleToggleCompleted = async () => {
    if (!task) return;
    try {
      const updated = await updateTask(task.id, { completed: !task.completed });
      setTask(updated);
    } catch (err) {
      Alert.alert('Erreur', err instanceof Error ? err.message : 'Échec de la mise à jour.');
    }
  };

  const handleDelete = () => {
    if (!task) return;
    Alert.alert(
      'Supprimer la tâche',
      'Êtes-vous sûr de vouloir supprimer cette tâche définitivement ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTask(task.id);
              router.replace('/(tabs)/tasks');
            } catch (err) {
              Alert.alert('Erreur', err instanceof Error ? err.message : 'Échec de la suppression.');
            }
          },
        },
      ]
    );
  };

  if (loading || error || !task) {
    return <StateView loading={loading} error={error} empty={!task} onRetry={loadTask} />;
  }

  const overdue = isTaskOverdue(task);

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>{task.title}</Text>
        <Text style={styles.row}>Module : {task.category}</Text>
        <Text style={[styles.row, overdue && styles.overdueText]}>
          Date limite : {task.dueDate} {overdue ? '(En retard)' : ''}
        </Text>
        <Text style={styles.row}>Priorité : {task.priority}</Text>
        <Text style={styles.row}>Statut : {task.completed ? 'Terminée' : 'À faire'}</Text>
      </View>

      <Pressable style={[styles.btn, styles.primaryBtn]} onPress={handleToggleCompleted}>
        <Text style={styles.btnText}>
          {task.completed ? 'Rouvrir la tâche' : 'Marquer comme terminée'}
        </Text>
      </Pressable>

      <Pressable
        style={[styles.btn, styles.editBtn]}
        onPress={() => router.push(`/task/form?id=${task.id}`)}
      >
        <Text style={styles.btnText}>Modifier</Text>
      </Pressable>

      <Pressable style={[styles.btn, styles.deleteBtn]} onPress={handleDelete}>
        <Text style={styles.btnText}>Supprimer</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9', padding: 16 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  title: { fontSize: 22, fontWeight: 'bold', color: '#0F172A', marginBottom: 12 },
  row: { fontSize: 15, color: '#334155', marginBottom: 6, textTransform: 'capitalize' },
  overdueText: { color: '#DC2626', fontWeight: '700' },
  btn: { paddingVertical: 14, borderRadius: 10, alignItems: 'center', marginBottom: 10 },
  primaryBtn: { backgroundColor: '#16A34A' },
  editBtn: { backgroundColor: '#1E3A8A' },
  deleteBtn: { backgroundColor: '#DC2626' },
  btnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});