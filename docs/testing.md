# Roomie: testing

**Device:** physical iPhone with Expo Go. The tests switch between the demo accounts roshan@gmail.com, mek@gmail.com and zing@gmail.com, after running `npm run seed`.

**How to read the tables:**
- **Pass** means the test was run and behaved as expected. The date column says when.
- A **blank** result means the test hasn't been run on the phone yet.

## 1. Automated checks

| Check | Command | Result | Date |
|---|---|---|---|
| TypeScript type check | `npx tsc --noEmit` | Pass (no errors) | 7 Dec 2026 |
| ESLint | `npm run lint` | Pass (no errors or warnings) | 7 Dec 2026 |
| Expo project health | `npx expo-doctor` | Pass (20/20 checks) | 7 Dec 2026 |
| Firestore security rules (Firebase emulator) | rules test script | Pass (21/21 checks) | 25 Nov 2026 |
| Firestore rules against the live project | `npm run seed` (writes the demo data through the rules, then checks that refused writes are refused) | Pass | 25 Nov 2026 |

## 2. Earlier device tests (Project 2 and Firebase milestone)

These were run on the iPhone during development, before the Project 3 changes.

| # | Test | Expected | Result | Date |
|---|---|---|---|---|
| D1 | Take a receipt photo with the camera and save the purchase | The photo uploads (1200×1600). The purchase shows with a thumbnail. | Pass | 25 Nov 2026 |
| D2 | Log in as Mek, then as Zing, and open that purchase | Both accounts see the same purchase and receipt photo | Pass | 25 Nov 2026 |
| D3 | Live sync between accounts, plus local notifications | Changes appear for the other accounts. Banners and reminders show. | Pass | 25 Nov 2026 |

## 3. Final test pass for Project 3 (to run on the iPhone)

Run these after `npm run seed`. Fill in the **Result** (Pass or Fail, plus a note) and the **Date** columns.

### Accounts and navigation

| # | Test | Expected | Result | Date |
|---|---|---|---|---|
| T1 | Open the app, tap **I already have an account**, log in as roshan@gmail.com | Lands on Home | | |
| T2 | Log in with a wrong password | Error message; stays on Login | | |
| T3 | Close Expo Go completely and reopen the app | Still logged in; goes straight to Home | | |
| T4 | Tap each bottom tab: Home, Chores, Expenses, House | Each tab opens, and the active tab is highlighted | | |
| T5 | On Home, tap the balance card | Opens the Expenses tab | | |
| T6 | Open any detail screen and use the back arrow, then the iOS swipe-back gesture | Returns to the previous screen | | |
| T7 | Watch a screen open | Content fades and slides in smoothly | | |

### Chores

| # | Test | Expected | Result | Date |
|---|---|---|---|---|
| T8 | As Roshan (admin), add a weekly chore | It appears in the list for every housemate | | |
| T9 | As the person whose turn it is, tick the chore | It passes to the next person in the turn order | | |
| T10 | Log in as Mek (not admin) and look at the Chores tab | There's no + button. Mek can only tick his own turns. | | |

### Camera and receipts

| # | Test | Expected | Result | Date |
|---|---|---|---|---|
| T11 | Expenses → +, then tap **Snap the receipt** and take a photo | The photo preview shows, with **Photos** and **Retake** buttons | | |
| T12 | Tap **Photos** and choose a picture from the library | The preview changes to the chosen picture | | |
| T13 | In a new purchase, tap **Choose from photos instead** | The photo library opens, and the chosen photo becomes the preview | | |
| T14 | Fill in the item and amount, then Save | Saves after the upload, and the purchase shows with its thumbnail | | |
| T15 | Tap the purchase card | The detail screen shows the receipt, the total, each person's share and the split | | |
| T16 | Tap the receipt on the detail screen | The full photo opens full screen. Close (X) returns to the detail screen. | | |
| T17 | Try to save a purchase without a photo | “Attach a photo of the receipt” shows under the photo box; nothing is saved | | |
| T18 | Deny camera permission in iOS Settings, then tap **Snap the receipt** | A message offers **Open Settings** | | |

### Money and contact buttons

| # | Test | Expected | Result | Date |
|---|---|---|---|---|
| T19 | As Roshan, Expenses → **Settle up** next to Mek | The amount owed and Mek's PayID show; tapping the PayID copies it | | |
| T20 | Tap **Email Mek** | Mail opens with Mek's address and a subject filled in | | |
| T21 | Open Settle up for someone with no PayID (Zing, after seeding) | **Ask Zing for their PayID** shows. Tapping it opens Mail with a pre-written message. | | |
| T22 | Tap **I've paid**, then log in as the other person and tap **Got it** | The balance updates for both accounts | | |
| T23 | House tab: tap the mail icon next to a housemate | Mail opens addressed to that housemate | | |
| T24 | House tab as admin: tap a housemate | Options to **Make admin** and **Remove from house** | | |

### Layout on different sizes

| # | Test | Expected | Result | Date |
|---|---|---|---|---|
| T25 | Turn on iOS Settings → Accessibility → Display & Text Size → Larger Text, then reopen the app | Text gets bigger; nothing is cut off, and screens scroll | | |
| T26 | Open Add purchase with the keyboard up | The Save button stays reachable above the keyboard | | |

## 4. Bugs found and fixed

| Bug | Fix | Date |
|---|---|---|
| The lint rule *react-hooks/refs* flagged the new screen animation | Used React Native's `useAnimatedValue` instead of reading a ref during render | 7 Dec 2026 |
| `expo-doctor` reported 8 packages behind the SDK 58 patch releases | Updated with `npx expo install --fix` | 7 Dec 2026 |

Add any bugs you find during the Section 3 tests here.
