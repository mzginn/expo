import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

type Message = {
  id: string;
  roomId: string;
  authorId: string;
  text?: string;
  imageUrl?: string;
  createdAt: string;
};

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

let supabase: SupabaseClient | null = null;
if (SUPABASE_URL && SUPABASE_ANON_KEY) {
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: false,
    },
  });
}

// Local fallback: naive in-memory + AsyncStorage persistence for 10-20 users
const LOCAL_MESSAGES_KEY = 'local_messages_v1';

async function readLocalMessages(): Promise<Message[]> {
  try {
    const raw = await AsyncStorage.getItem(LOCAL_MESSAGES_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Message[];
  } catch {
    return [];
  }
}

async function writeLocalMessages(messages: Message[]): Promise<void> {
  await AsyncStorage.setItem(LOCAL_MESSAGES_KEY, JSON.stringify(messages));
}

export async function sendTextMessage(roomId: string, authorId: string, text: string): Promise<void> {
  if (supabase) {
    await supabase.from('messages').insert({ room_id: roomId, author_id: authorId, text });
    return;
  }
  const existing = await readLocalMessages();
  const next: Message = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    roomId,
    authorId,
    text,
    createdAt: new Date().toISOString(),
  };
  await writeLocalMessages([next, ...existing]);
}

export async function sendImageMessage(roomId: string, authorId: string, imageUrl: string): Promise<void> {
  if (supabase) {
    await supabase.from('messages').insert({ room_id: roomId, author_id: authorId, image_url: imageUrl });
    return;
  }
  const existing = await readLocalMessages();
  const next: Message = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    roomId,
    authorId,
    imageUrl,
    createdAt: new Date().toISOString(),
  };
  await writeLocalMessages([next, ...existing]);
}

export async function listRooms(): Promise<{ id: string; name: string }[]> {
  if (supabase) {
    const { data } = await supabase.from('rooms').select('id,name').order('name');
    return (data ?? []).map(r => ({ id: String(r.id), name: r.name as string }));
  }
  // Local: derive rooms from messages authors/pairs
  const msgs = await readLocalMessages();
  const map = new Map<string, { id: string; name: string }>();
  for (const m of msgs) {
    if (!map.has(m.roomId)) map.set(m.roomId, { id: m.roomId, name: `Room ${m.roomId.slice(-4)}` });
  }
  if (map.size === 0) {
    const defaultRoomId = 'general';
    map.set(defaultRoomId, { id: defaultRoomId, name: 'General' });
  }
  return Array.from(map.values());
}

export async function getMessages(roomId: string): Promise<Message[]> {
  if (supabase) {
    const { data } = await supabase
      .from('messages')
      .select('id,room_id,author_id,text,image_url,created_at')
      .eq('room_id', roomId)
      .order('created_at', { ascending: false });
    return (data ?? []).map((m: any) => ({
      id: String(m.id),
      roomId: m.room_id,
      authorId: String(m.author_id),
      text: m.text ?? undefined,
      imageUrl: m.image_url ?? undefined,
      createdAt: m.created_at,
    }));
  }
  const msgs = await readLocalMessages();
  return msgs.filter(m => m.roomId === roomId).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

// Simple streaks: consecutive days with at least one image message between two users/room
export async function getRoomStreak(roomId: string): Promise<number> {
  const msgs = await getMessages(roomId);
  const days = new Set(
    msgs
      .filter(m => !!m.imageUrl)
      .map(m => new Date(m.createdAt).toISOString().slice(0, 10))
  );
  // Count consecutive days up to today
  let streak = 0;
  const today = new Date();
  for (;;) {
    const d = new Date(today);
    d.setDate(today.getDate() - streak);
    const key = d.toISOString().slice(0, 10);
    if (days.has(key)) streak += 1; else break;
  }
  return streak;
}

export function isRemoteEnabled(): boolean {
  return !!supabase;
}


