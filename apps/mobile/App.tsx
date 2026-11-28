import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

type Decision = {
  id: string;
  title: string;
  status: string;
  description?: string;
  updatedAt: string;
  _count?: { options: number };
};

const TOKEN_KEY = 'decision_studio_token';
const API_URL =
  Constants.expoConfig?.extra?.apiUrl ??
  'http://localhost:4000/api';

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const apiRequest = useCallback(async (path: string, accessToken: string | null, options: RequestInit = {}) => {
    const headers = new Headers(options.headers);
    headers.set('Content-Type', 'application/json');
    if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
    const response = await fetch(`${API_URL}${path}`, { ...options, headers });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(
        typeof body?.message === 'string' ? body.message : 'The request could not be completed.',
      );
    }
    return body;
  }, []);

  const loadDecisions = useCallback(
    async (accessToken: string) => {
      setLoading(true);
      setError('');
      try {
        setDecisions(await apiRequest('/decisions', accessToken));
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : 'Could not load decisions.');
      } finally {
        setLoading(false);
      }
    },
    [apiRequest],
  );

  useEffect(() => {
    AsyncStorage.getItem(TOKEN_KEY)
      .then((storedToken) => {
        setToken(storedToken);
        if (storedToken) return loadDecisions(storedToken);
      })
      .finally(() => setReady(true));
  }, [loadDecisions]);

  async function authenticate() {
    setLoading(true);
    setError('');
    try {
      const result = await apiRequest(
        authMode === 'login' ? '/auth/login' : '/auth/register',
        null,
        {
          method: 'POST',
          body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
        },
      );
      await AsyncStorage.setItem(TOKEN_KEY, result.accessToken);
      setToken(result.accessToken);
      setPassword('');
      await loadDecisions(result.accessToken);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    if (token) {
      try {
        await apiRequest('/auth/logout', token, { method: 'POST' });
      } catch {
        // Clear the local session even when the API is unavailable.
      }
    }
    await AsyncStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setDecisions([]);
  }

  async function createDecision() {
    if (!token || title.trim().length < 2) return;
    setLoading(true);
    setError('');
    try {
      await apiRequest('/decisions', token, {
        method: 'POST',
        body: JSON.stringify({ title: title.trim(), category: 'Other' }),
      });
      setTitle('');
      setShowCreate(false);
      await loadDecisions(token);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not create decision.');
    } finally {
      setLoading(false);
    }
  }

  if (!ready) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator color="#315ea8" />
      </SafeAreaView>
    );
  }

  if (!token) {
    return (
      <SafeAreaView style={styles.authContainer}>
        <View style={styles.authCard}>
          <Text style={styles.eyebrow}>DECISION STUDIO</Text>
          <Text style={styles.authTitle}>
            {authMode === 'login' ? 'Welcome back' : 'Create an account'}
          </Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            secureTextEntry
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={authenticate}
            disabled={loading}
            accessibilityRole="button"
          >
            <Text style={styles.primaryButtonText}>
              {loading ? 'Please wait...' : authMode === 'login' ? 'Sign in' : 'Create account'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setError('');
              setAuthMode(authMode === 'login' ? 'register' : 'login');
            }}
          >
            <Text style={styles.switchText}>
              {authMode === 'login' ? 'New here? Create an account' : 'Already registered? Sign in'}
            </Text>
          </TouchableOpacity>
        </View>
        <StatusBar style="auto" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>WORKSPACE</Text>
          <Text style={styles.title}>My decisions</Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={() => setShowCreate(!showCreate)}>
          <Text style={styles.addButtonText}>{showCreate ? '×' : '+'}</Text>
        </TouchableOpacity>
      </View>

      {showCreate ? (
        <View style={styles.createCard}>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="What are you deciding?"
            autoFocus
          />
          <TouchableOpacity style={styles.primaryButton} onPress={createDecision} disabled={loading}>
            <Text style={styles.primaryButtonText}>{loading ? 'Creating...' : 'Create decision'}</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading && decisions.length === 0 ? (
        <View style={styles.emptyState}>
          <ActivityIndicator color="#315ea8" />
        </View>
      ) : decisions.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.mark}>
            <Text style={styles.markText}>D</Text>
          </View>
          <Text style={styles.emptyTitle}>Start with a decision</Text>
          <Text style={styles.emptyCopy}>
            Compare the real trade-offs and revisit what you learned later.
          </Text>
          <TouchableOpacity style={styles.primaryButton} onPress={() => setShowCreate(true)}>
            <Text style={styles.primaryButtonText}>Create decision</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={decisions}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.decisionCard}
              onPress={() => Alert.alert(item.title, `${item.status.replaceAll('_', ' ')} · ${item._count?.options ?? 0} alternatives`)}
            >
              <Text style={styles.decisionTitle}>{item.title}</Text>
              <Text style={styles.decisionMeta}>
                {item.status.replaceAll('_', ' ').toLowerCase()} · {item._count?.options ?? 0} alternatives
              </Text>
            </TouchableOpacity>
          )}
        />
      )}

      <View style={styles.tabBar}>
        <Text style={styles.tabActive}>Decisions</Text>
        <TouchableOpacity onPress={logout}>
          <Text style={styles.tab}>Sign out</Text>
        </TouchableOpacity>
      </View>
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7f7f4', paddingHorizontal: 16, paddingTop: 20 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f7f7f4' },
  authContainer: { flex: 1, backgroundColor: '#f7f7f4', alignItems: 'center', justifyContent: 'center', padding: 16 },
  authCard: { width: '100%', maxWidth: 420, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#dde1e7', padding: 24, gap: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { color: '#647184', fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  title: { color: '#1e2938', fontSize: 28, fontWeight: '700', marginTop: 4 },
  authTitle: { color: '#1e2938', fontSize: 30, fontWeight: '700', marginBottom: 8 },
  addButton: { width: 44, height: 44, borderRadius: 8, backgroundColor: '#315ea8', alignItems: 'center', justifyContent: 'center' },
  addButtonText: { color: '#fff', fontSize: 24 },
  createCard: { marginTop: 16, padding: 12, backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: '#dde1e7', gap: 10 },
  input: { minHeight: 48, borderWidth: 1, borderColor: '#dde1e7', borderRadius: 8, backgroundColor: '#fff', color: '#1e2938', paddingHorizontal: 12 },
  primaryButton: { minHeight: 48, borderRadius: 8, backgroundColor: '#315ea8', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  primaryButtonText: { color: '#fff', fontWeight: '700' },
  switchText: { color: '#315ea8', textAlign: 'center', fontWeight: '700', marginTop: 4 },
  error: { color: '#9f2d24', marginVertical: 8 },
  emptyState: { flex: 1, marginVertical: 24, borderRadius: 12, borderWidth: 1, borderColor: '#dde1e7', backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', padding: 24 },
  mark: { width: 44, height: 44, borderRadius: 10, borderWidth: 1, borderColor: '#dde1e7', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  markText: { color: '#315ea8', fontWeight: '800' },
  emptyTitle: { color: '#1e2938', fontSize: 20, fontWeight: '700' },
  emptyCopy: { maxWidth: 300, color: '#647184', lineHeight: 22, textAlign: 'center', marginVertical: 12 },
  list: { gap: 8, paddingVertical: 20 },
  decisionCard: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#dde1e7', borderRadius: 10, padding: 16 },
  decisionTitle: { color: '#1e2938', fontSize: 16, fontWeight: '700' },
  decisionMeta: { color: '#647184', marginTop: 6, fontSize: 13, textTransform: 'capitalize' },
  tabBar: { height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#dde1e7' },
  tab: { color: '#647184', fontSize: 12 },
  tabActive: { color: '#1e2938', fontSize: 12, fontWeight: '700' },
});
