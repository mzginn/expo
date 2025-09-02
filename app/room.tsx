import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { getMessages, sendImageMessage, sendTextMessage } from '@/lib/supabase';
import * as ImagePicker from 'expo-image-picker';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Msg = { id: string; roomId: string; authorId: string; text?: string; imageUrl?: string; createdAt: string };

const CURRENT_USER_ID = 'me';

export default function RoomScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const roomId = id ?? 'general';
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const insets = useSafeAreaInsets();

  async function refresh() {
    try {
      console.log('Loading messages for room:', roomId);
      const ms = await getMessages(roomId);
      console.log('Loaded messages:', ms.length, 'messages');
      setMessages(ms);
      setLoading(false);
    } catch (err) {
      console.error('Error loading messages:', err);
      setLoading(false);
    }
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



  async function takePhoto() {
    console.log('Camera button pressed');
    try {
      // Request camera permissions
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Camera permission is required to take photos');
        return;
      }

      const res = await ImagePicker.launchCameraAsync({ 
        mediaTypes: ImagePicker.MediaTypeOptions.Images, 
        quality: 0.8,
        allowsEditing: true,
        aspect: [4, 3]
      });
      
      if (res.canceled || res.assets.length === 0) return;
      await handleImageResult(res.assets[0].uri);
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo');
    }
  }

  async function pickFromLibrary() {
    console.log('Photo library button pressed');
    try {
      // Request media library permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Photo library permission is required to select photos');
        return;
      }

      const res = await ImagePicker.launchImageLibraryAsync({ 
        mediaTypes: ImagePicker.MediaTypeOptions.Images, 
        quality: 0.8,
        allowsEditing: true,
        aspect: [4, 3]
      });
      
      if (res.canceled || res.assets.length === 0) return;
      await handleImageResult(res.assets[0].uri);
    } catch (error) {
      console.error('Error picking from library:', error);
      Alert.alert('Error', 'Failed to select photo');
    }
  }

  async function handleImageResult(uri: string) {
    try {
      // The sendImageMessage function now handles uploading to storage bucket
      await sendImageMessage(roomId, CURRENT_USER_ID, uri);
      await refresh();
    } catch (error) {
      console.error('Error sending image:', error);
    }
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
    <ThemedView style={{ flex: 1 }}>
      <Stack.Screen options={{ title: roomId === 'general' ? 'Chat' : `Room ${roomId.slice(-4)}` }} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.select({ ios: 'padding', android: 'height' })}>
        <View style={{ flex: 1 }}>
          {messages.length === 0 ? (
            <ThemedView style={styles.center}>
              <ThemedText style={styles.emptyTitle}>No messages yet</ThemedText>
              <ThemedText style={styles.subtle}>Start the conversation by sending a message below</ThemedText>
            </ThemedView>
          ) : (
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
          )}
        </View>
        <View style={[styles.inputContainer, { 
          paddingBottom: Math.max(insets.bottom + 55, 43),
          paddingTop: 12
        }]}>
          <View style={styles.inputRow}>
            <Pressable 
              style={({ pressed }) => [
                styles.iconBtn, 
                pressed && styles.iconBtnPressed
              ]} 
              onPress={takePhoto}
            >
              <ThemedText style={styles.iconText}>📷</ThemedText>
            </Pressable>
            <Pressable 
              style={({ pressed }) => [
                styles.iconBtn, 
                pressed && styles.iconBtnPressed
              ]} 
              onPress={pickFromLibrary}
            >
              <ThemedText style={styles.iconText}>🖼️</ThemedText>
            </Pressable>
            <TextInput
              style={styles.input}
              placeholder="Type a message"
              placeholderTextColor="rgba(127,127,127,0.6)"
              value={text}
              onChangeText={setText}
              multiline={false}
              returnKeyType="send"
              onSubmitEditing={onSend}
            />
            <Pressable style={[styles.sendBtn, !text.trim() && styles.sendBtnDisabled]} onPress={onSend}>
              <ThemedText style={!text.trim() && styles.sendBtnTextDisabled}>Send</ThemedText>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '600', textAlign: 'center' },
  subtle: { opacity: 0.7, textAlign: 'center' },
  msg: { marginVertical: 6, padding: 10, borderRadius: 12, maxWidth: '80%', gap: 8 },
  me: { alignSelf: 'flex-end', backgroundColor: 'rgba(59,130,246,0.2)' },
  them: { alignSelf: 'flex-start', backgroundColor: 'rgba(107,114,128,0.2)' },
  image: { width: 220, height: 320, borderRadius: 10 },
  time: { fontSize: 10, opacity: 0.6 },
  inputContainer: { 
    backgroundColor: 'rgba(0,0,0,0.02)', 
    borderTopWidth: 1, 
    borderTopColor: 'rgba(127,127,127,0.1)'
  },
  inputRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    gap: 8 
  },
  input: { 
    flex: 1, 
    backgroundColor: 'rgba(127,127,127,0.12)', 
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    borderRadius: 20,
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'rgba(127,127,127,0.2)'
  },
  iconBtn: { 
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    borderRadius: 20, 
    backgroundColor: 'rgba(127,127,127,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(127,127,127,0.3)',
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center'
  },
  iconBtnPressed: {
    backgroundColor: 'rgba(127,127,127,0.25)',
    transform: [{ scale: 0.95 }]
  },
  iconText: {
    fontSize: 18
  },
  sendBtn: { 
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    borderRadius: 20, 
    backgroundColor: 'rgba(59,130,246,0.8)',
    minWidth: 60,
    alignItems: 'center'
  },
  sendBtnDisabled: {
    backgroundColor: 'rgba(127,127,127,0.2)'
  },
  sendBtnTextDisabled: {
    opacity: 0.5
  },
});


