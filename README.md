

```markdown
#  Budget Tracker

A personalised offline-first personal finance Android app built for a private client.
Track income, expenses, budgets, and savings goals with a premium fintech UI.

## Features

- Dashboard with live balance, income, expense, and savings summary
- Expense logging with 9 categories, payment method, and date picker
- Income tracking with multiple source types
- Monthly budget with progress bar and overspend alerts
- Transaction history with search, filters, sort, and swipe to edit or delete
- Analytics with pie chart, bar chart, and savings trend graph
- Savings goals with circular progress tracking and fund management
- Dark and light mode support
- App PIN lock for security
- CSV export for full transaction history
- Fully offline — no internet or server required

## Tech Stack

- React 18
- Vite 5
- Capacitor 6 (Android)
- Recharts
- React Router v6
- LocalStorage for offline data persistence

## Project Structure

```
src/
├── contexts/       Global state management
├── utils/          Database layer and constants
├── components/     Reusable UI components
└── pages/          All app screens
```

## Getting Started

Clone the repository and install dependencies:

```bash
npm install
```

Run in browser for development:

```bash
npm run dev
```

Build for Android:

```bash
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

Then in Android Studio go to Build and select Generate Signed APK.

## Requirements

- Node.js 18 or higher
- Android Studio
- Java 17 or higher

## Screenshots

Coming soon

## License

Private project built for a client. Not for redistribution.

## Author

Built by Surya Prakash Jha — Robotics Mentor and STEM Trainer 
```

---

**Tips before publishing:**

- Replace "Coming soon" under Screenshots once you have APK screenshots
- Update the Author section with your actual GitHub profile link if you want
- Add a `LICENSE` file if the client later wants it open sourced
