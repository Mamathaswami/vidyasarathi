# VidyaSarathi - AI-Powered Rural Literacy Platform

## Project Overview
**Project Name:** VidyaSarathi (meaning "Vehicle of Knowledge" in Sanskrit)
**Type:** Progressive Web Application (PWA) with Offline Support
**Core Functionality:** An AI-powered literacy platform designed for rural areas with low internet connectivity, featuring offline learning, multilingual support, and personalized education.
**Target Users:** Rural students, teachers, and educational administrators in India

---

## System Architecture

### High-Level Architecture
```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React PWA)                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐│
│  │  Student │  │  Teacher │  │   Admin  │  │ Service Worker   ││
│  │   View   │  │   View   │  │   View   │  │ (Offline Cache)  ││
│  └──────────┘  └──────────┘  └──────────┘  └──────────────────┘│
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTPS (REST API)
┌────────────────────────────▼────────────────────────────────────┐
│                      BACKEND (FastAPI)                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐│
│  │   Auth   │  │ Content  │  │ Progress │  │    AI Services   ││
│  │   APIs   │  │   APIs   │  │   APIs   │  │ (Translation/AI) ││
│  └──────────┘  └──────────┘  └──────────┘  └──────────────────┘│
└────────────────────────────┬────────────────────────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        ▼                    ▼                    ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  PostgreSQL  │    │   Redis      │    │  File Storage│
│  (Primary DB)│    │  (Cache)     │    │  (Media)     │
└──────────────┘    └──────────────┘    └──────────────┘
```

### Component Architecture
```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                              │
├─────────────────────────────────────────────────────────────────┤
│  • React SPA with PWA                                           │
│  • IndexedDB for offline data                                   │
│  • Service Worker for caching                                    │
│  • Tailwind CSS for styling                                      │
└─────────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────────┐
│                       API GATEWAY LAYER                          │
├─────────────────────────────────────────────────────────────────┤
│  • FastAPI REST Endpoints                                        │
│  • JWT Authentication                                            │
│  • Rate Limiting                                                 │
│  • Request Validation                                            │
└─────────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────────┐
│                      BUSINESS LOGIC LAYER                        │
├─────────────────────────────────────────────────────────────────┤
│  • User Management Service                                       │
│  • Content Management Service                                    │
│  • Progress Tracking Service                                     │
│  • AI/ML Service (Translation, TTS, STT, Chatbot)                │
│  • Sync Service (Offline-Online)                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────────┐
│                        DATA LAYER                                │
├─────────────────────────────────────────────────────────────────┤
│  • PostgreSQL (User, Content, Progress)                          │
│  • SQLite (Offline backup)                                       │
│  • Redis (Session, Cache)                                        │
│  • Local Storage/IndexedDB (Client cache)                        │
└─────────────────────────────────────────────────────────────────┘
```

---

## UI/UX Specification

### Layout Structure

#### Page Sections
1. **Header (64px height)**
   - Logo (left)
   - Navigation menu (center)
   - User profile/Language selector (right)

2. **Main Content Area**
   - Dynamic content based on user role
   - Responsive grid layout

3. **Footer (48px height)**
   - Copyright, links, offline status indicator

### Responsive Breakpoints
- **Mobile:** 320px - 767px (single column)
- **Tablet:** 768px - 1023px (2 columns)
- **Desktop:** 1024px+ (3-4 columns)

### Visual Design

#### Color Palette
- **Primary:** #2E7D32 (Forest Green - represents growth/education)
- **Primary Light:** #60AD5E
- **Primary Dark:** #005005
- **Secondary:** #FF6F00 (Amber - represents energy)
- **Secondary Light:** #FFA040
- **Secondary Dark:** #C43E00
- **Background:** #FAFAFA (Light Gray)
- **Surface:** #FFFFFF (White)
- **Text Primary:** #212121
- **Text Secondary:** #757575
- **Error:** #D32F2F
- **Success:** #388E3C
- **Warning:** #F57C00

#### Typography
- **Font Family:** 
  - Primary: "Noto Sans Devanagari", "Noto Sans", sans-serif
  - Headings: "Poppins", sans-serif
- **Font Sizes:**
  - H1: 2rem (32px)
  - H2: 1.75rem (28px)
  - H3: 1.5rem (24px)
  - H4: 1.25rem (20px)
  - Body: 1rem (16px)
  - Small: 0.875rem (14px)
  - Caption: 0.75rem (12px)

#### Spacing System
- Base unit: 4px
- XS: 4px, SM: 8px, MD: 16px, LG: 24px, XL: 32px, XXL: 48px

#### Visual Effects
- Card shadows: 0 2px 8px rgba(0,0,0,0.1)
- Hover transitions: 200ms ease-in-out
- Button hover: brightness(1.1)
- Loading animations: Pulse effect

### Components

#### Navigation
- Mobile: Bottom navigation bar with 5 icons
- Desktop: Top horizontal menu
- States: default, hover (#60AD5E), active (#005005)

#### Buttons
- Primary: Green background, white text
- Secondary: Amber background, white text
- Outline: Transparent with border
- States: default, hover, active, disabled

#### Cards
- White background with shadow
- 16px padding
- 8px border radius
- Hover: slight elevation increase

#### Forms
- Large input fields (48px height for touch)
- Clear labels with icons
- Error states with red border
- Success states with green border

#### Offline Indicator
- Yellow banner at top when offline
- Sync icon when data pending upload

---

## Functionality Specification

### User Roles

#### Student Features
1. **Dashboard**
   - Progress overview
   - Recommended lessons
   - Recent activity
   - Offline content status

2. **Learning**
   - Browse lessons by subject/grade
   - Watch videos (streaming/downloaded)
   - Take quizzes
   - Chat with AI tutor
   - Track progress

3. **Offline Mode**
   - Download lessons for offline
   - View downloaded content
   - Take offline quizzes
   - Sync when online

4. **Profile**
   - View achievements
   - Change language
   - Settings

#### Teacher/Content Creator Features
1. **Content Management**
   - Create lessons
   - Upload videos/documents
   - Create quizzes
   - Manage content visibility

2. **Student Analytics**
   - View student progress
   - Identify struggling students
   - Assign personalized content

#### Admin Features
1. **User Management**
   - Manage users (CRUD)
   - Assign roles
   - View activity logs

2. **Content Management**
   - Approve/reject content
   - Manage categories
   - Bulk operations

3. **Analytics Dashboard**
   - User statistics
   - Content performance
   - Regional analytics

### AI Features

#### Multilingual Translation
- Supported languages: Hindi, Telugu, Tamil, Kannada, Bengali, Marathi, Gujarati, English
- Translate: UI, Content, Chatbot responses
- Library: googletrans or indic-trans library

#### Text-to-Speech (TTS)
- Read lessons aloud
- Multiple language support
- Adjustable speed (0.5x, 1x, 1.5x, 2x)
- Library: Web Speech API

#### Speech-to-Text (STT)
- Voice input for search
- Pronunciation practice
- Voice-based quiz answers
- Library: Web Speech API

#### AI Chatbot Tutor
- Explain concepts in simple language
- Answer questions
- Provide examples
- Multi-language support
- Fallback to rule-based responses

#### Personalized Learning
- Track user progress
- Recommend next lessons
- Identify weak areas
- Adaptive difficulty

### Offline Functionality

#### PWA Features
- Service Worker for caching
- App manifest for installation
- Offline page
- Background sync

#### Data Sync
- Queue changes when offline
- Auto-sync when online
- Conflict resolution (server wins)
- Sync status indicators

---

## Database Schema

### Users Table
```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    role VARCHAR(20) DEFAULT 'student', -- student, teacher, admin
    language VARCHAR(20) DEFAULT 'en',
    profile_image VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);
```

### Subjects Table
```sql
CREATE TABLE subjects (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    name_hi VARCHAR(100), -- Hindi
    name_te VARCHAR(100), -- Telugu
    name_ta VARCHAR(100), -- Tamil
    name_kn VARCHAR(100), -- Kannada
    description TEXT,
    icon VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Lessons Table
```sql
CREATE TABLE lessons (
    id SERIAL PRIMARY KEY,
    subject_id INTEGER REFERENCES subjects(id),
    title VARCHAR(200) NOT NULL,
    title_translated JSON, -- Multi-language titles
    description TEXT,
    description_translated JSON,
    content TEXT,
    content_translated JSON,
    video_url VARCHAR(500),
    video_duration INTEGER, -- seconds
    thumbnail VARCHAR(500),
    grade_level INTEGER, -- 1-12
    order_index INTEGER DEFAULT 0,
    is_premium BOOLEAN DEFAULT FALSE,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_published BOOLEAN DEFAULT FALSE
);
```

### Quizzes Table
```sql
CREATE TABLE quizzes (
    id SERIAL PRIMARY KEY,
    lesson_id INTEGER REFERENCES lessons(id),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    passing_score INTEGER DEFAULT 40,
    time_limit INTEGER, -- minutes, NULL for no limit
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Quiz Questions Table
```sql
CREATE TABLE quiz_questions (
    id SERIAL PRIMARY KEY,
    quiz_id INTEGER REFERENCES quizzes(id),
    question_text TEXT NOT NULL,
    question_text_translated JSON,
    question_type VARCHAR(20), -- multiple_choice, true_false, fill_blank
    options JSON, -- Array of options
    correct_answer JSON,
    explanation TEXT,
    points INTEGER DEFAULT 1,
    order_index INTEGER DEFAULT 0
);
```

### Progress Table
```sql
CREATE TABLE progress (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    lesson_id INTEGER REFERENCES lessons(id),
    status VARCHAR(20) DEFAULT 'not_started', -- not_started, in_progress, completed
    watch_time INTEGER DEFAULT 0, -- seconds watched
    completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, lesson_id)
);
```

### Quiz Attempts Table
```sql
CREATE TABLE quiz_attempts (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    quiz_id INTEGER REFERENCES quizzes(id),
    score INTEGER,
    total_questions INTEGER,
    passed BOOLEAN,
    answers JSON,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);
```

### Downloads Table (Offline)
```sql
CREATE TABLE downloads (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    lesson_id INTEGER REFERENCES lessons(id),
    content_type VARCHAR(20), -- video, document, quiz
    file_path VARCHAR(500),
    file_size INTEGER,
    downloaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_accessed TIMESTAMP,
    UNIQUE(user_id, lesson_id, content_type)
);
```

### Chat History Table
```sql
CREATE TABLE chat_history (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    message TEXT NOT NULL,
    response TEXT NOT NULL,
    language VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Sync Queue Table
```sql
CREATE TABLE sync_queue (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    table_name VARCHAR(50) NOT NULL,
    record_id INTEGER NOT NULL,
    operation VARCHAR(20), -- insert, update, delete
    data JSON,
    status VARCHAR(20) DEFAULT 'pending', -- pending, synced, failed
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    synced_at TIMESTAMP
);
```

---

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh` - Refresh token

### Users
- `GET /api/users` - List users (admin)
- `GET /api/users/{id}` - Get user details
- `PUT /api/users/{id}` - Update user
- `DELETE /api/users/{id}` - Delete user

### Subjects
- `GET /api/subjects` - List subjects
- `POST /api/subjects` - Create subject
- `GET /api/subjects/{id}` - Get subject details
- `PUT /api/subjects/{id}` - Update subject
- `DELETE /api/subjects/{id}` - Delete subject

### Lessons
- `GET /api/lessons` - List lessons (with filters)
- `POST /api/lessons` - Create lesson
- `GET /api/lessons/{id}` - Get lesson details
- `PUT /api/lessons/{id}` - Update lesson
- `DELETE /api/lessons/{id}` - Delete lesson
- `POST /api/lessons/{id}/download` - Mark for download

### Quizzes
- `GET /api/quizzes` - List quizzes
- `POST /api/quizzes` - Create quiz
- `GET /api/quizzes/{id}` - Get quiz with questions
- `POST /api/quizzes/{id}/submit` - Submit quiz attempt

### Progress
- `GET /api/progress` - Get user progress
- `POST /api/progress` - Update progress
- `GET /api/progress/stats` - Get progress statistics

### AI Services
- `POST /api/ai/translate` - Translate text
- `POST /api/ai/tts` - Text to speech
- `POST /api/ai/chat` - Chat with AI tutor
- `POST /api/ai/recommendations` - Get personalized recommendations

### Sync
- `GET /api/sync/status` - Get sync status
- `POST /api/sync/push` - Push offline changes
- `GET /api/sync/pull` - Pull server changes

---

## Acceptance Criteria

### Functional Requirements
- [ ] User can register and login with JWT authentication
- [ ] Students can browse and view lessons
- [ ] Students can watch videos (online and offline)
- [ ] Students can take quizzes
- [ ] Students can chat with AI tutor
- [ ] Teachers can create and manage content
- [ ] Admins can manage users and view analytics
- [ ] App works offline with downloaded content
- [ ] Data syncs when connection is available
- [ ] UI supports multiple Indian languages

### Performance Requirements
- [ ] First Contentful Paint < 2 seconds
- [ ] Time to Interactive < 3 seconds
- [ ] Offline mode loads within 1 second
- [ ] API response time < 500ms

### Accessibility Requirements
- [ ] WCAG 2.1 Level AA compliance
- [ ] Support for screen readers
- [ ] High contrast mode
- [ ] Touch-friendly targets (min 44x44px)

### Offline Requirements
- [ ] App installs as PWA
- [ ] Service worker caches static assets
- [ ] IndexedDB stores user data
- [ ] Offline indicator shows status
- [ ] Sync queue handles pending changes

