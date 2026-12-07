# Roomie

**Shared living, simplified.** Roomie is an iPhone app for students in share houses. Housemates take turns on chores, split shared purchases (with a photo of the receipt) and keep track of who owes whom. Everything syncs live between housemates' phones through Firebase.

ITC502 Mobile Development, Project 3: the final React Native app, built from the Figma prototype in Project 1 and the Project 2 milestone.

- **GitHub:** https://github.com/roshanbastakoti/roomie
- **Figma prototype:** https://www.figma.com/proto/O6hm4zHURu9Ku7VpbS1otY/Roshan---Roomie-App-Concept

## Screenshots

All 13 screens (house setup has a Create and a Join view, so 14 images), exported from the final Figma design the app is built from ([Figma file](https://www.figma.com/design/O6hm4zHURu9Ku7VpbS1otY/ROOMIE-V1?node-id=29-4)). Project 3 additions, such as the email buttons on the House tab and Settle up, are in the app but not in these mockups.

| Splash | Login | Sign up | Create a house |
|---|---|---|---|
| <img src="docs/screenshots/01-splash.png" alt="Splash" width="180"> | <img src="docs/screenshots/02-login.png" alt="Login" width="180"> | <img src="docs/screenshots/03-sign-up.png" alt="Sign up" width="180"> | <img src="docs/screenshots/04-house-setup-create.png" alt="Create a house" width="180"> |

| Join a house | Home | Chores | Add chore |
|---|---|---|---|
| <img src="docs/screenshots/05-house-setup-join.png" alt="Join a house" width="180"> | <img src="docs/screenshots/06-home.png" alt="Home" width="180"> | <img src="docs/screenshots/07-chores.png" alt="Chores" width="180"> | <img src="docs/screenshots/08-add-chore.png" alt="Add chore" width="180"> |

| Expenses | Add purchase (camera) | Purchase detail | Settle up |
|---|---|---|---|
| <img src="docs/screenshots/09-expenses.png" alt="Expenses" width="180"> | <img src="docs/screenshots/10-add-purchase.png" alt="Add purchase (camera)" width="180"> | <img src="docs/screenshots/11-purchase-detail.png" alt="Purchase detail" width="180"> | <img src="docs/screenshots/12-settle-up.png" alt="Settle up" width="180"> |

| House | PayID |
|---|---|
| <img src="docs/screenshots/13-house.png" alt="House" width="180"> | <img src="docs/screenshots/14-payid.png" alt="PayID" width="180"> |

## Features

**Accounts and houses**
- Sign up and log in with email and password (Firebase Authentication). You stay logged in after closing the app.
- Create a house (you become its admin) or join one with a 6-character invite code.
- The admin can share or regenerate the invite code, make someone else admin, or remove a housemate (with a warning if money is still owed).

**Chores**
- Chores repeat once, weekly or fortnightly, and have a turn order.
- When the person whose turn it is ticks a chore off, it passes to the next housemate.
- The admin adds, edits and deletes chores.

**Expenses and receipts (camera)**
- **Image capture:** take a photo of the receipt inside the app with the phone camera (`expo-image-picker`). If camera access was refused, the app explains why and offers to open Settings.
- **Image selection:** choose an existing photo from the photo library instead, or swap the photo before saving.
- **Image display:** each purchase in the list shows a small receipt thumbnail. The purchase detail screen shows a larger preview, and tapping it opens the full photo full screen.
- Split a purchase equally between the housemates you tick. Amounts are worked out in whole cents, and the payer covers any leftover cents.

**Paying back**
- One running balance with each housemate.
- **Settle up:** shows how much you owe, with a copy button for the other person's PayID. You tap "I've paid", and they confirm with "Got it". Roomie records payments; it never moves money.

**Contact buttons**
- Email any housemate from the House tab.
- On Settle up, email the person you owe, or, if they haven't added a PayID, ask them for one with a pre-written message.

**Notifications** (local, work in Expo Go)
- A banner when a housemate adds a purchase you're part of, pays you, or confirms your payment, or when a chore becomes your turn.
- Chore reminders at 6 pm the day before and 8 am on the day.

**Design and navigation**
- 13 screens matching the Figma design (cream, coral and ink colours, Inter font, 4-pt spacing), built from shared components.
- Stack navigation for sign-in and detail screens, four bottom tabs (Home · Chores · Expenses · House), and modal forms.
- Clickable cards: purchases open their detail screen, balances open Settle up, and the Home balance card opens Expenses.
- Responsive layout: content scrolls on short screens, side padding shrinks on small phones (iPhone SE), and content stops widening at 560 pt on large screens. Receipt photos keep a 4:3 shape at any width.
- Screens fade and slide in when they open; buttons shrink slightly when pressed.

## Tech stack

| | |
|---|---|
| Framework | Expo SDK 58, React Native 0.88, React 19 |
| Language | TypeScript |
| Navigation | Expo Router (built on React Navigation: Stack, Bottom Tabs, modals) |
| Backend | Firebase Authentication + Cloud Firestore (live data shared between phones) |

### Dependencies used
- `expo-router`, `react-native-screens`, `react-native-safe-area-context`: navigation
- `firebase`: Firebase JS SDK (Auth and Firestore; works in Expo Go)
- `@react-native-async-storage/async-storage`: keeps you logged in between launches
- `expo-image-picker`: receipt photos from the camera or photo library
- `expo-image-manipulator`: shrinks receipt photos before they're saved
- `expo-notifications`: housemate activity banners and chore reminders
- `expo-clipboard`: copy a housemate's PayID
- `@expo-google-fonts/inter`, `expo-font`: the Inter font from the Figma design
- `@expo/vector-icons`: tab and UI icons
- `expo-splash-screen`, `expo-status-bar`, `expo-linking`, `expo-constants`

Dev tools: TypeScript, ESLint (`eslint-config-expo`), `@expo/ngrok` (tunnel for `npm start`).

## How to run

You need:
- a current LTS version of Node.js
- the **Expo Go** app on your phone

1. Install the dependencies:
   ```bash
   npm install
   ```
   If it reports a peer-dependency conflict, run `npm install --legacy-peer-deps` instead.
2. Create the Firebase config file. Copy `.env.example` to `.env` and fill in the web app config from the Firebase console (Project settings → Your apps → Web app). The `.env` file is not in GitHub.
3. Start the app:
   ```bash
   npm start
   ```
   This starts Expo through a tunnel, so it works on any network.
4. Scan the QR code with the iPhone Camera (or with Expo Go on Android).

If your phone and computer are on the same Wi-Fi, you can use `npm run start:lan` instead, which is faster.

**Expo Go on iPhone (57 and later):** Expo Go and the Expo CLI must be signed in to the same Expo account.
- On the computer, run `npx expo login`.
- In Expo Go, tap the account icon and sign in to the same account.

Inside Roomie, each person still logs in with their own Roomie account.

### Demo accounts
`npm run seed` creates (or resets) a sample house called "RoshanHome" with invite code `RSH482`.

| Email | Password | Role |
|---|---|---|
| roshan@gmail.com | 123456 | Admin |
| mek@gmail.com | 123456 | Housemate |
| zing@gmail.com | 123456 | Housemate |

### Checks
```bash
npx tsc --noEmit     # type check
npm run lint         # ESLint
npx expo-doctor      # Expo project health
```

## Firebase

The app uses the Firebase project **roomie-b59ac** (Spark plan, free).

- **Authentication:** Email/Password.
- **Firestore:** `firestore.rules` controls who can read and write each document. For example:
  - only housemates can see a house's data
  - joining a house needs the current invite code
  - only the payer can edit a purchase

  To publish rule changes, run `npm run deploy:firebase`.

Receipt photos are stored in Firestore as JPEG data, so the project stays on the free plan (Firebase Storage needs the paid Blaze plan). Saving a purchase writes two documents in one batch:
- `expenses/{id}`: item, amount, payer, who shares the cost, and a ~160 px thumbnail for the list
- `receipts/{id}`: the full photo (longest side up to 1600 px), downloaded only when someone opens the purchase

Collections: `users`, `houses`, `invites`, `chores`, `expenses`, `receipts`, `settlements`.

## Project structure

```
assets/              app icon and splash image
src/
  app/               screens: each file is a route (Expo Router)
    index.tsx          Splash
    login.tsx          Login
    signup.tsx         Sign up
    house-setup.tsx    Create or join a house
    (tabs)/            Home · Chores · Expenses · House (bottom tabs)
    expense/[id].tsx   Purchase detail (receipt, full-screen viewer)
    settle/[userId].tsx  Settle up (PayID, contact)
    chore-form.tsx, expense-form.tsx, payid-form.tsx   modal forms
  components/        reusable UI: Screen, Card, Button, Field, Avatar, list rows,
                     balances, receipt picker, form sheet
  lib/               Firebase connection, receipt photo helper, notifications, contact helper
  store/             data model, app state (Firestore listeners and actions), money and date helpers
  theme.ts           colours, fonts and spacing from the Figma file
firestore.rules      Firestore security rules
scripts/             seed-demo.mjs (demo house), demo receipt images, receipt viewer
```

## Testing

The app was tested on a physical iPhone in Expo Go, switching between the three demo accounts:
- photo upload from the camera and the library
- live sync between accounts
- notifications

The Firestore rules were checked with the Firebase emulator (21 checks, 25 Nov 2026) and against the live project by the seed script.

The full checklist and results are in [docs/testing.md](docs/testing.md).

## Known limitations
- Push notifications from a server need a development build (Expo Go doesn't support remote push from SDK 53 onwards), so Roomie uses local notifications only.
- Housemates who moved out show as "Former housemate" in old purchases.
- Roomie records payments but doesn't move money.
