# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Chat + Streaks (Local-first) Setup

This starter was extended to include a minimal chat with image "streaks" similar to Snapchat, designed for ~10–20 users.

Features:
- Chats list with basic rooms
- Room view with text messages and photo messages
- Local-first storage fallback using AsyncStorage
- Streak counter: counts consecutive days with at least one photo in a room

Routes:
- Tabs → Chats
- `/room?id=<roomId>`

Dependencies:
- `@supabase/supabase-js` (optional, if you configure backend)
- `expo-image-picker`, `expo-file-system`, `@react-native-async-storage/async-storage`

Environment (optional):
- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

If env vars are present, messages are written to Supabase tables; otherwise they are stored locally.

Supabase schema (optional):
```sql
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  author_id uuid not null,
  text text,
  image_url text,
  created_at timestamptz not null default now()
);

create index on public.messages(room_id, created_at desc);
```

Notes:
- For local fallback, images are copied to app cache and referenced by URI.
- This is intentionally minimal and not production-secure (no auth, rate limits, etc.).

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
