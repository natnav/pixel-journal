# Pixel Journal - Retro Productivity App

## Concept & Vision

A cozy, nostalgic journal application that feels like using a Game Boy from the 90s. The app combines task management, habit tracking, and a pomodoro timer in a charming pixel-art aesthetic with soft pastel colors and satisfying 8-bit sound-inspired visual feedback. Every interaction should feel playful and rewarding, turning productivity into a delightful retro gaming experience.

## Design Language

### Aesthetic Direction
Inspired by handheld gaming devices (Game Boy, early Tamagotchi) mixed with vaporwave softness. Chunky pixel fonts, scanline effects, limited color palettes per "device," and bouncy micro-interactions that feel like pressing physical buttons.

### Color Palette
```
--pixel-black: #1a1c2c
--pixel-dark: #333c57
--pixel-gray: #566c86
--pixel-light-gray: #94b0c2
--pixel-cream: #f4f4f4
--pixel-pink: #ff77a8
--pixel-peach: #ffccac
--pixel-yellow: #f9e27c
--pixel-mint: #a7f070
--pixel-teal: #38b764
--pixel-sky: #99e5e5
--pixel-lavender: #b4a7d6
--pixel-purple: #7a5c99
```

### Typography
- **Primary**: "Press Start 2P" (Google Font) - authentic pixel font for headers and UI elements
- **Fallback**: monospace

### Spatial System
- Base unit: 8px grid system
- Border thickness: 4px solid (pixel-perfect borders)
- Border radius: 0px (sharp corners only for true pixel feel)
- Shadows: Offset shadows using pixel-art technique (2px right, 2px down, darker shade)

### Motion Philosophy
- **Button Press**: Scale down to 0.95 on click, immediate snap back
- **Task Completion**: Shake animation + pixel confetti burst
- **Timer Tick**: Subtle bounce on each second
- **Tab Switch**: Slide transition with pixel "glitch" effect
- **Hover States**: Color shift + slight lift with shadow increase

### Visual Assets
- Custom pixel-art icons using inline SVG
- Decorative pixel hearts, stars, and sparkles
- 8-bit style progress bars with segmented fills
- CRT scanline overlay (subtle, optional toggle)

## Layout & Structure

### Page Structure
Single-page app with a tabbed navigation system styled as a retro handheld device:

```
┌─────────────────────────────────────────┐
│  ╔═══════════════════════════════════╗  │
│  ║     ★ PIXEL JOURNAL ★              ║  │
│  ╠═══════════════════════════════════╣  │
│  ║  [TODO]  [HABITS]  [POMO]         ║  │
│  ╠═══════════════════════════════════╣  │
│  ║                                   ║  │
│  ║        CONTENT AREA               ║  │
│  ║                                   ║  │
│  ║                                   ║  │
│  ╚═══════════════════════════════════╝  │
│         🔋░░░░░░░░░  LEVEL 1           │
└─────────────────────────────────────────┘
```

### Responsive Strategy
- Mobile-first design
- Device frame adapts: phone → tablet → desktop
- Max content width: 600px (keeps cozy feel)

## Features & Interactions

### 1. To-Do/Reminder List
- **Add Task**: Click pixel "+" button, type in retro input field, press Enter
- **Complete Task**: Click checkbox → satisfying pixel checkmark animation, task slides to "completed" section
- **Delete Task**: Swipe or click trash icon (pixelated trash can)
- **Priority Levels**: Low (mint), Medium (yellow), High (pink) - shown as colored left border
- **Due Dates**: Optional date picker, overdue tasks flash gently
- **Empty State**: Pixel cat mascot with "No quests yet! Start your adventure~" message

### 2. Habit Tracker
- **Add Habit**: "+" button → name + target frequency (daily/weekly)
- **Track**: Tap grid cell to mark complete (fills with checkmark pixel art)
- **Streaks**: Counter showing consecutive days, fire emoji for 7+ days
- **Weekly View**: 7-column grid showing last 7 days
- **Progress Ring**: Circular pixel-art progress indicator
- **Stats**: Current streak, best streak, completion rate

### 3. Pomodoro Timer
- **Timer Display**: Large pixel digits (MM:SS), chunky retro LCD style
- **Controls**: Play/Pause (pixel play button), Reset, Skip
- **Modes**: Work (25min), Short Break (5min), Long Break (15min)
- **Sessions**: Track completed pomodoros, show "tomato" icons for each completed
- **Sound Toggle**: Pixel speaker icon, visual-only alarm option
- **Notifications**: Browser notification when timer completes

### 4. XP/Level System (Gamification)
- Earn XP for: completing tasks (10 XP), completing habits (15 XP), finishing pomodoros (25 XP)
- Levels: 1-99, each level requires progressively more XP
- Level-up animation: Screen flash + "LEVEL UP!" pixel banner
- Display: Bottom of device frame showing level and XP bar

## Component Inventory

### Device Frame
- Rounded outer border (cream color)
- Inner screen area (dark gray with subtle noise texture)
- Header with app title and decorative stars
- Tab bar with pixel button styling
- Footer with battery indicator and level display

### Tab Button
- States: Default (dark), Active (bright + pressed effect), Hover (slight glow)
- Pixel border, uppercase text
- Icon + label

### Task Item
- Pixel checkbox (unchecked/checked states)
- Task text with strikethrough on complete
- Priority indicator (left border color)
- Due date badge (if set)
- Delete button (appears on hover)
- Hover: Slight lift, background color shift

### Habit Cell
- States: Empty (outlined), Filled (checkmark), Missed (X mark)
- 40x40px tap target
- Tap feedback: Brief scale animation

### Timer Display
- 7-segment pixel font for numbers
- Colon blinks every second during countdown
- Background glow effect during active timer

### Input Field
- Pixel border
- Placeholder text in light gray
- Focus state: Border color change to pink
- Blinking pixel cursor

### Button
- Primary: Filled background, white text
- Secondary: Outlined, colored text
- All states: Default, Hover (lift), Active (pressed down), Disabled (grayed out)

### Modal
- Centered overlay
- Pixel border frame
- Slide-down entrance animation
- Close button (pixel X in corner)

## Technical Approach

### Frontend (React)
```
/frontend
├── /src
│   ├── /components
│   │   ├── DeviceFrame.jsx
│   │   ├── TabBar.jsx
│   │   ├── TodoList.jsx
│   │   ├── TaskItem.jsx
│   │   ├── HabitTracker.jsx
│   │   ├── HabitGrid.jsx
│   │   ├── Pomodoro.jsx
│   │   ├── Timer.jsx
│   │   └── XPBar.jsx
│   ├── /hooks
│   │   ├── usePomodoro.js
│   │   └── useXP.js
│   ├── /styles
│   │   └── pixel.css
│   ├── App.jsx
│   └── main.jsx
├── index.html
└── package.json
```

### Backend (Node.js/Express)
```
/backend
├── /routes
│   ├── todos.js
│   ├── habits.js
│   └── xp.js
├── /data
│   └── database.json (simple JSON file storage)
├── server.js
└── package.json
```

### API Endpoints
```
GET    /api/todos        - Get all tasks
POST   /api/todos        - Create task
PUT    /api/todos/:id    - Update task
DELETE /api/todos/:id    - Delete task

GET    /api/habits       - Get all habits with history
POST   /api/habits       - Create habit
PUT    /api/habits/:id   - Update habit (toggle completion)
DELETE /api/habits/:id   - Delete habit

GET    /api/xp           - Get user XP and level
POST   /api/xp           - Add XP, returns new level if leveled up
```

### Data Model
```javascript
// Task
{
  id: "uuid",
  text: "string",
  completed: boolean,
  priority: "low" | "medium" | "high",
  dueDate: "ISO date" | null,
  createdAt: "ISO date",
  xp: 10
}

// Habit
{
  id: "uuid",
  name: "string",
  frequency: "daily" | "weekly",
  targetDays: [0,1,2,3,4,5,6], // for weekly
  history: [{ date: "YYYY-MM-DD", completed: boolean }],
  currentStreak: number,
  bestStreak: number,
  xpPerCompletion: 15
}

// User XP
{
  xp: number,
  level: number,
  totalXpEarned: number
}
```

### Storage
- Simple JSON file database for MVP
- Data persists in /backend/data/database.json
- Each category (todos, habits, xp) stored separately

### Dependencies
- Frontend: React, Vite
- Backend: Express, cors, uuid
