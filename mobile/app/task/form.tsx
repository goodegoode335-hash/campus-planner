import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter, useNavigation } from 'expo-router';
import { Priority } from '../../src/types/task';
import { createTask, fetchTaskById, updateTask } from '../../src/services/api';
import { getTodayISO, isValidDateString } from '../../src/utils/taskHelpers';

const PRIORITIES: Priority[] = ['basse', 'moyenne', 'haute'];

export default function TaskFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEdit = Boolean(id);
  const router = useRouter();
  const navigation = useNavigation();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [dueDate, setDueDate] = useState(getTodayISO());
  const [priority, setPriority] = useState<Priority>('moyenne');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: isEdit ? 'Modifier la tâche' : 'Nouvelle tâche' });
    if (isEdit && id) {
      fetchTaskById(id)
        .then((task) => {
          setTitle(task.title);
          setCategory(task.category);
          setDueDate(task.dueDate);
          setPriority(task.priority);
        })
        .catch(() => setFormError('Impossible de charger la tâche.'));
    }
  }, [id, isEdit, navigation]);

  const handleSubmit = async () => {
    const cleanTitle = title.trim();
    const cleanCategory = category.trim();
    const cleanDate = dueDate.trim();

    if (!cleanTitle) return setFormError('Le titre est obligatoire.');
    if (!cleanCategory) return setFormError('Le module est obligatoire.');
    if (!isValidDateString(cleanDate)) {
      return setFormError('Date invalide. Format attendu : AAAA-MM-JJ.');
    }

    try {
      setSubmitting(true);
      setFormError(null);
      if (isEdit && id) {
        await updateTask(id, {
          title: cleanTitle,
          category: cleanCategory,
          dueDate: cleanDate,
          priority,
        });
      } else {
        await createTask({
          title: cleanTitle,
          category: cleanCategory,
          dueDate: cleanDate,
          priority,
          completed: false,
        });
      }
      router.back();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Échec de l’enregistrement.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {formError && <Text style={styles.error}>{formError}</Text>}

      <Text style={styles.label}>Titre *</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
        placeholder="Ex : Réviser React Native"
      />

      <Text style={styles.label}>Module / Catégorie *</Text>
      <TextInput
        style={styles.input}
        value={category}
        onChangeText={setCategory}
        placeholder="Ex : Développement mobile"
      />

      <Text style={styles.label}>Date limite (AAAA-MM-JJ) *</Text>
      <TextInput
        style={styles.input}
        value={dueDate}
        onChangeText={setDueDate}
        placeholder="2026-12-25"
      />

      <Text style={styles.label}>Priorité</Text>
      <View style={styles.priorityRow}>
        {PRIORITIES.map((p) => (
          <Pressable
            key={p}
            style={[styles.pBtn, priority === p && styles.pBtnActive]}
            onPress={() => setPriority(p)}
          >
            <Text style={[styles.pText, priority === p && styles.pTextActive]}>{p}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable
        style={[styles.submitBtn, submitting && styles.disabledBtn]}
        onPress={handleSubmit}
        disabled={submitting}
      >
        <Text style={styles.submitText}>
          {submitting ? 'Enregistrement...' : isEdit ? 'Enregistrer' : 'Créer la tâche'}
        </Text>
      </Pressable>

      <Pressable style={styles.cancelBtn} onPress={() => router.back()}>
        <Text style={styles.cancelText}>Annuler</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  content: { padding: 16 },
  error: {
    backgroundColor: '#FEE2E2',
    color: '#B91C1C',
    padding: 10,
    borderRadius: 8,
    marginBottom: 14,
    fontSize: 13,
  },
  label: { fontSize: 14, fontWeight: '600', color: '#334155', marginBottom: 6 },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    marginBottom: 14,
    color: '#0F172A',
  },
  priorityRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  pBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
  },
  pBtnActive: { backgroundColor: '#1E3A8A' },
  pText: { color: '#334155', fontWeight: '600', textTransform: 'capitalize' },
  pTextActive: { color: '#FFFFFF' },
  submitBtn: {
    backgroundColor: '#1E3A8A',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  disabledBtn: { opacity: 0.6 },
  submitText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  cancelBtn: { paddingVertical: 12, alignItems: 'center' },
  cancelText: { color: '#64748B', fontSize: 15, fontWeight: '600' },
});