import React from 'react';
import { View, TextInput, Pressable, Text, StyleSheet } from 'react-native';
import { Priority, StatusFilter } from '../types/task';

interface FilterBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  status: StatusFilter;
  onStatusChange: (val: StatusFilter) => void;
  priority: Priority | 'all';
  onPriorityChange: (val: Priority | 'all') => void;
}

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Toutes' },
  { value: 'todo', label: 'À faire' },
  { value: 'done', label: 'Terminées' },
];

const PRIORITY_OPTIONS: { value: Priority | 'all'; label: string }[] = [
  { value: 'all', label: 'Toutes' },
  { value: 'haute', label: 'Haute' },
  { value: 'moyenne', label: 'Moyenne' },
  { value: 'basse', label: 'Basse' },
];

export function FilterBar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
}: FilterBarProps) {
  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Rechercher une tâche par titre..."
        value={search}
        onChangeText={onSearchChange}
        placeholderTextColor="#94A3B8"
      />

      <View style={styles.row}>
        {STATUS_OPTIONS.map((opt) => (
          <Pressable
            key={opt.value}
            style={[styles.chip, status === opt.value && styles.chipActive]}
            onPress={() => onStatusChange(opt.value)}
          >
            <Text style={[styles.chipText, status === opt.value && styles.chipTextActive]}>
              {opt.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.row}>
        {PRIORITY_OPTIONS.map((opt) => (
          <Pressable
            key={opt.value}
            style={[styles.chip, priority === opt.value && styles.chipActiveSecondary]}
            onPress={() => onPriorityChange(opt.value)}
          >
            <Text style={[styles.chipText, priority === opt.value && styles.chipTextActive]}>
              {opt.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 6,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#E2E8F0',
  },
  chipActive: {
    backgroundColor: '#1E3A8A',
  },
  chipActiveSecondary: {
    backgroundColor: '#0F766E',
  },
  chipText: {
    fontSize: 12,
    color: '#334155',
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
});