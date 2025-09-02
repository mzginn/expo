import { useLocalSearchParams, Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { getMessages, sendTextMessage, sendImageMessage } from '@/lib/supabase';

type Msg = { id: string; roomId: string; authorId: string; text?: string; imageUrl?: string; createdAt: string };

const CURRENT_USER_ID = 'me';

export default function RoomScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const roomId = id ?? 'general';
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState('');

  async function refresh() {
    const ms = await getMessages(roomId);
    setMessages(ms);
    setLoading(false);
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  async function onSend() {
    if (!text.trim()) return;
    await sendTextMessage(roomId, CURRENT_USER_ID, text.trim());
    setText('');
    await refresh();
  }

  async function onPickImage() {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
    if (res.canceled || res.assets.length === 0) return;
    const uri = res.assets[0].uri;
    // For remote backends you'd upload and get a URL. For local fallback we store the file in cache and reference by URI.
    let imageUrl = uri;
    try {
      const filename = uri.split('/').pop() ?? `photo-${Date.now()}.jpg`;
      const dest = `${FileSystem.cacheDirectory}${filename}`;
      await FileSystem.copyAsync({ from: uri, to: dest });
      imageUrl = dest;
    } catch {}
    await sendImageMessage(roomId, CURRENT_USER_ID, imageUrl);
    await refresh();
  }

  if (loading) {
    return (
      <ThemedView style={styles.center}>
        <ActivityIndicator />
        <ThemedText>Loading…</ThemedText>
      </ThemedView>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.select({ ios: 'padding', android: undefined })}>
      <Stack.Screen options={{ title: roomId === 'general' ? 'Chat' : `Room ${roomId.slice(-4)}` }} />
      <ThemedView style={{ flex: 1 }}>
        <FlatList
          inverted
          data={messages}
          keyExtractor={(m) => m.id}
          renderItem={({ item }) => (
            <View style={[styles.msg, item.authorId === CURRENT_USER_ID ? styles.me : styles.them]}>
              {item.text ? <ThemedText>{item.text}</ThemedText> : null}
              {item.imageUrl ? (
                <Image source={{ uri: item.imageUrl }} style={styles.image} />
              ) : null}
              <ThemedText style={styles.time}>{new Date(item.createdAt).toLocaleTimeString()}</ThemedText>
            </View>
          )}
          contentContainerStyle={{ padding: 12 }}
        />
        <View style={styles.inputRow}>
          <Pressable style={styles.iconBtn} onPress={onPickImage}>
            <ThemedText>📷</ThemedText>
          </Pressable>
          <TextInput
            style={styles.input}
            placeholder="Type a message"
            value={text}
            onChangeText={setText}
          />
          <Pressable style={styles.sendBtn} onPress={onSend}>
            <ThemedText>Send</ThemedText>
          </Pressable>
        </View>
      </ThemedView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  msg: { marginVertical: 6, padding: 10, borderRadius: 12, maxWidth: '80%', gap: 8 },
  me: { alignSelf: 'flex-end', backgroundColor: 'rgba(59,130,246,0.2)' },
  them: { alignSelf: 'flex-start', backgroundColor: 'rgba(107,114,128,0.2)' },
  image: { width: 220, height: 320, borderRadius: 10 },
  time: { fontSize: 10, opacity: 0.6 },
  inputRow: { flexDirection: 'row', alignItems: 'center', padding: 8, gap: 8 },
  input: { flex: 1, backgroundColor: 'rgba(127,127,127,0.08)', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10 },
  iconBtn: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, backgroundColor: 'rgba(127,127,127,0.08)' },
  sendBtn: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, backgroundColor: 'rgba(127,127,127,0.18)' },
});


