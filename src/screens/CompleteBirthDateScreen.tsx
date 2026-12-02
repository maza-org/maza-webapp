import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar, ChevronLeft, Save } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import DatePicker from '../components/DatePicker';
import api from '../services/api';
import { birthdayFromDisplay, birthdayToDisplay, validBirthday } from '../utils/assessmentBirthday';

export default function CompleteBirthDateScreen({ navigation }: any) {
  const { user, updateUser } = useAuth();
  const { colors } = useTheme();
  const [dob, setDob] = useState(() => birthdayToDisplay(user?.dob));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const save = async () => {
    if (saving || !user) return;
    const birthday = birthdayFromDisplay(dob);
    if (!birthday) { setError('Seleccione uma data de nascimento válida, que não seja futura.'); return; }
    setSaving(true); setError('');
    try {
      const response = await api.patch(`/users/${user.id}`, { dob: birthday });
      if (!validBirthday(response.data?.dob)) throw new Error('A data de nascimento não foi confirmada pelo servidor. Tente novamente.');
      await updateUser({ ...user, ...response.data, profile: response.data.profile ?? user.profile });
      navigation.navigate('BotAssessment');
    } catch (failure: any) {
      setError(failure?.response?.data?.error || failure?.message || 'Não foi possível guardar a data. Tente novamente.');
    } finally { setSaving(false); }
  };
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
    <View style={[styles.header, { borderBottomColor: colors.border }]}><TouchableOpacity accessibilityRole="button" accessibilityLabel="Voltar" disabled={saving} onPress={() => navigation.navigate('BotAssessment')} style={styles.back}><ChevronLeft size={24} color={colors.text} /></TouchableOpacity><Text style={[styles.headerText, { color: colors.text }]}>Completar perfil</Text></View>
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Calendar size={34} color={colors.primary} />
      <Text style={[styles.title, { color: colors.text }]}>Data de nascimento</Text>
      <Text style={[styles.description, { color: colors.textMuted }]}>Precisamos da sua data de nascimento para recomendar uma jornada adequada à sua idade.</Text>
      <View style={{ width: '100%', marginVertical: 24 }} pointerEvents={saving ? 'none' : 'auto'}><DatePicker label="Data de nascimento" required value={dob} onChange={value => { setDob(value); setError(''); }} /></View>
      {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      <TouchableOpacity accessibilityRole="button" disabled={saving} onPress={save} style={[styles.save, { backgroundColor: colors.primary, opacity: saving ? 0.65 : 1 }]}>{saving ? <ActivityIndicator color="#fff" /> : <Save size={18} color="#fff" />}<Text style={styles.saveText}>{saving ? 'A guardar...' : 'Guardar e continuar avaliação'}</Text></TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" disabled={saving} onPress={() => navigation.navigate('Main')} style={styles.later}><Text style={{ color: colors.textMuted }}>Agora não</Text></TouchableOpacity>
    </ScrollView>
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, padding: 12, gap: 8 }, back: { padding: 8 }, headerText: { fontSize: 18, fontWeight: '700' },
  content: { width: '100%', maxWidth: 520, alignSelf: 'center', padding: 24, paddingTop: 40, alignItems: 'flex-start' },
  title: { fontSize: 24, fontWeight: '700', marginTop: 18 }, description: { fontSize: 15, lineHeight: 24, marginTop: 12 },
  save: { width: '100%', paddingVertical: 15, paddingHorizontal: 14, borderRadius: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }, saveText: { color: '#fff', fontWeight: '700', fontSize: 14, flexShrink: 1 },
  later: { alignSelf: 'center', padding: 18 }, error: { color: '#B42318', fontSize: 14, lineHeight: 21, marginBottom: 18 },
});
