# Roomie

**Shared living, simplified.** Roomie is a mobile app for students in share houses. It lets housemates take turns on chores, split shared purchases and keep track of who owes whom.

ITC502 Mobile Development, Project 2: React Native implementation of the Figma prototype from Project 1.

## Tech stack

| | |
|---|---|
| Framework | Expo SDK 57, React Native 0.86 |
| Language | TypeScript |
| Navigation | Expo Router (built on React Navigation: Stack, Bottom Tabs, modals) |
| Storage | AsyncStorage (data is saved on the phone) |

### Dependencies used
- `expo-router`, `react-native-screens`, `react-native-safe-area-context`: navigation
- `@expo-google-fonts/inter`, `expo-font`: the Inter font from the Figma design
- `@expo/vector-icons`: tab and UI icons
- `@react-native-async-storage/async-storage`: saves accounts and house data
- `expo-image-picker`: receipt photos (camera or photo library)
- `expo-clipboard`: copy a housemate's PayID
- `expo-splash-screen`, `expo-status-bar`, `expo-linking`, `expo-constants`

## How to run

You need a current LTS version of Node.js, and the **Expo Go** app on your phone (or an iOS Simulator or Android emulator).

```bash
npm install
npx expo start
```

Scan the QR code with the iPhone Camera (or with Expo Go on Android). Your phone and computer must be on the same network. If they can't connect (for example on university Wi-Fi), run `npx expo start --tunnel`.

If `npm install` reports a peer-dependency conflict, run `npm install --legacy-peer-deps`.

### Demo accounts
The app starts with a sample house called "RoshanHome" (invite code `RSH482`).

| Email | Password | Role |
|---|---|---|
| roshan@gmail.com | 123456 | Admin |
| mek@gmail.com | 123456 | Housemate |
| zing@gmail.com | 123456 | Housemate |

To restore the sample data, long-press the logo on the splash screen for about 1.5 seconds.

## Project structure

```
assets/            app icon and splash image
src/
  app/             screens: each file is a route (Expo Router)
    index.tsx        Splash
    login.tsx        Login
    signup.tsx       Sign up
    house-setup.tsx  Create or join a house
    (tabs)/          Home · Chores · Expenses · House
    expense/[id].tsx Purchase detail
    settle/[userId].tsx  Settle up
    chore-form.tsx, expense-form.tsx, payid-form.tsx   modal forms
  components/      reusable UI (Button, Card, Field, Avatar, rows, receipt picker, form sheet)
  store/           data model, app state, money and date helpers
  theme.ts         colours, fonts and spacing from the Figma file
```

## Current status (Project 2 milestone)

**Done**
- Splash and Login screens, plus Sign up, with stack navigation
- Create a house or join one with a 6-character invite code
- Four bottom tabs: Home, Chores, Expenses, House
- Chores that repeat once, weekly or fortnightly and pass to the next person when ticked
- Purchases with a receipt photo, split equally between the housemates you choose
- **Clickable purchase cards** that open a detail screen
- A running balance with each housemate, plus Settle up with a PayID copy button and payment confirmation
- Admin tools: make someone admin, remove a housemate, generate a new invite code
- UI matches the Figma design (colours, Inter font, spacing) using shared components

**Next (final project)**
- Firebase Auth and Firestore, so housemates share live data across phones
- Receipt photos stored in Firebase Storage
- Chore-day reminders with `expo-notifications`
