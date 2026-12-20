import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Task } from '../types/task';
import { isTaskOverdue } from '../utils/taskHelpers';

interface TaskCardProps {
  task: Task;
  onPress: () => void;
}

const PRIORITY_COLORS = {
  basse: '#16A34A',
  moyenne: '#D97706',
  haute: '#DC2626',
};

export function TaskCard({ task, onPress }: TaskCardProps) {
  const overdue = isTaskOverdue(task);
  const badgeColor = PRIORITY_COLORS[task.priority];

  return (
    <Pressable style={[styles.card, overdue && styles.overdueCard]} onPress={onPress}>
      <View style={styles.header}>
        <Text style={[styles.title, task.completed && styles.completedText]} numberOfLines={1}>
          {task.title}
        </Text>
        <View style={[styles.badge, { backgroundColor: badgeColor }]}>
          <Text style={styles.badgeText}>{task.priority}</Text>
        </View>
      </View>

      <Text style={styles.category}>{task.category}</Text>

      <View style={styles.footer}>
        <Text style={[styles.date, overdue && styles.overdueText]}>
          Échéance : {task.dueDate} {overdue ? '• En retard' : ''}
        </Text>
        <Text style={[styles.status, task.completed ? styles.doneText : styles.todoText]}>
          {task.completed ? 'Terminée' : 'À faire'}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  overdueCard: {
    borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#64748B',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  category: {
    marginTop: 4,
    fontSize: 13,
    color: '#475569',
  },
  footer: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    fontSize: 12,
    color: '#64748B',
  },
  overdueText: {
    color: '#DC2626',
    fontWeight: '600',
  },
  status: {
    fontSize: 12,
    fontWeight: '600',
  },
  doneText: {
    color: '#16A34A',
  },
  todoText: {
    color: '#1E3A8A',
  },
});