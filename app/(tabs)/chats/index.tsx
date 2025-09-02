import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { listRooms, getRoomStreak } from '@/lib/supabase';

type Room = { id: string; name: string };

export default function ChatsScreen() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [streaks, setStreaks] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setError(null);
        console.log('Loading rooms...');
        const rs = await listRooms();
        console.log('Loaded rooms:', rs);
        setRooms(rs);
        
        if (rs.length === 0) {
          console.log('No rooms found, this might be why you see nothing');
        }
        
        const entries = await Promise.all(rs.map(async r => [r.id, await getRoomStreak(r.id)] as const));
        const map: Record<string, number> = {};
        for (const [id, s] of entries) map[id] = s;
        setStreaks(map);
        setLoading(false);
      } catch (err) {
        console.error('Error loading chats:', err);
        setError(err instanceof Error ? err.message : 'Failed to load chats');
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <ThemedView style={styles.center}>
        <ActivityIndicator />
        <ThemedText>Loading chats…</ThemedText>
      </ThemedView>
    );
  }

  if (error) {
    return (
      <ThemedView style={styles.center}>
        <ThemedText style={styles.error}>Error: {error}</ThemedText>
        <ThemedText style={styles.subtle}>Check your connection and try again</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={{ flex: 1 }}>
      <View style={styles.header}>
        <ThemedText type="title">Chats</ThemedText>
        <ThemedText style={styles.subtle}>Your rooms and streaks</ThemedText>
      </View>
      
      {rooms.length === 0 ? (
        <ThemedView style={styles.center}>
          <ThemedText style={styles.emptyTitle}>No chats yet</ThemedText>
          <ThemedText style={styles.subtle}>Start a conversation by creating a room or sending a message</ThemedText>
        </ThemedView>
      ) : (
        <FlatList
          data={rooms}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Link href={{ pathname: '/(tabs)/chats/[id]', params: { id: item.id } }} asChild>
              <Pressable style={styles.item}>
                <ThemedText type="defaultSemiBold" style={styles.name}>
                  {item.name || 'General'}
                </ThemedText>
                {streaks[item.id] ? (
                  <ThemedText style={styles.streak}>{`🔥 ${streaks[item.id]}`}</ThemedText>
                ) : (
                  <ThemedText style={styles.muted}>—</ThemedText>
                )}
              </Pressable>
            </Link>
          )}
          ItemSeparatorComponent={() => <ThemedView style={styles.sep} />}
          contentContainerStyle={styles.listPad}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  header: { paddingTop: 16, paddingHorizontal: 16, paddingBottom: 8, gap: 4 },
  subtle: { opacity: 0.7 },
  error: { color: '#ef4444', textAlign: 'center' },
  emptyTitle: { fontSize: 18, fontWeight: '600', textAlign: 'center' },
  listPad: { padding: 16, paddingTop: 8 },
  item: { padding: 18, borderRadius: 14, backgroundColor: 'rgba(127,127,127,0.08)', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  name: { fontSize: 17 },
  streak: { fontSize: 16 },
  muted: { opacity: 0.6 },
  sep: { height: 8 },
});



