# VidyaSarathi - AI-Powered Rural Literacy Platform

An innovative educational platform designed to bridge the gap between rural and urban education through technology, featuring offline learning capabilities and AI-powered tutoring in multiple Indian languages.

![VidyaSarathi Banner](https://img.shields.io/badge/VidyaSarathi-Education%20For%20All-green)

## 🌟 Features

### Core Features
- **Multi-role Access**: Students, Teachers, and Administrators
- **Offline-First PWA**: Learn without internet using downloaded content
- **AI-Powered Learning**: Personalized recommendations and tutoring

### AI Features
- **Multilingual Translation**: Support for Hindi, Telugu, Tamil, Kannada, and more
- **Text-to-Speech**: Listen to lessons in your preferred language
- **Speech-to-Text**: Voice input for search and practice
- **AI Chatbot Tutor**: 24/7 learning assistant

### Learning Features
- Video lessons with offline download
- Interactive quizzes
- Progress tracking
- Personalized learning paths
- Gamification elements

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- npm or yarn

### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the server
python -m app.main
```

The backend will start at `http://localhost:8000`

### Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

The frontend will start at `http://localhost:5173`

## 📱 Demo Accounts

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | admin123 |
| Teacher | teacher | teacher123 |
| Student | student | student123 |

## 🏗️ Project Structure

```
vidyasarathi/
├── backend/                    # FastAPI backend
│   ├── app/
│   │   ├── main.py            # Application entry point
│   │   ├── config.py          # Configuration
│   │   ├── database.py        # Database setup
│   │   ├── models.py          # SQLAlchemy models
│   │   ├── schemas.py         # Pydantic schemas
│   │   ├── auth.py            # JWT authentication
│   │   ├── routers/           # API endpoints
│   │   │   ├── auth.py
│   │   │   ├── users.py
│   │   │   ├── lessons.py
│   │   │   ├── quizzes.py
│   │   │   ├── progress.py
│   │   │   ├── ai.py
│   │   │   └── sync.py
│   │   └── services/          # Business logic
│   │       ├── translation.py
│   │       ├── tts.py
│   │       ├── chatbot.py
│   │       └── recommendation.py
│   └── requirements.txt
│
├── frontend/                   # React PWA frontend
│   ├── public/
│   │   ├── sw.js             # Service Worker
│   │   ├── offline.html      # Offline page
│   │   └── manifest.json     # PWA manifest
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── pages/            # Page components
│   │   ├── context/          # React contexts
│   │   ├── services/         # API services
│   │   ├── hooks/            # Custom hooks
│   │   └── utils/            # Utilities
│   └── package.json
│
├── SPEC.md                    # Detailed specification
├── TODO.md                    # Implementation checklist
└── README.md
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Lessons
- `GET /api/lessons` - List lessons
- `GET /api/lessons/{id}` - Get lesson details
- `POST /api/lessons/{id}/download` - Download for offline

### Quizzes
- `GET /api/quizzes/{id}` - Get quiz with questions
- `POST /api/quizzes/{id}/submit` - Submit quiz

### AI Services
- `POST /api/ai/translate` - Translate text
- `POST /api/ai/tts` - Text to speech
- `POST /api/ai/chat` - Chat with AI tutor
- `GET /api/ai/recommendations` - Get recommendations

### Progress
- `GET /api/progress` - Get user progress
- `POST /api/progress/{id}/complete` - Mark lesson complete
- `GET /api/progress/stats` - Get learning statistics

## 🎨 Tech Stack

### Frontend
- React 18 with Vite
- Tailwind CSS
- React Router
- React Icons
- IndexedDB for offline storage

### Backend
- FastAPI
- SQLAlchemy
- JWT Authentication
- SQLite (development) / PostgreSQL (production)

### AI Services
- googletrans (Translation)
- gTTS / Edge-TTS (Text-to-Speech)
- Rule-based chatbot with ML fallback

## 📋 Key Features Implementation

### Offline Mode
The app uses Service Workers for caching and IndexedDB for data storage:
- Static assets are cached on install
- API responses are cached for offline access
- User progress is stored locally
- Changes sync when online

### Multilingual Support
- UI available in Hindi, Telugu, Tamil, Kannada
- Content translation using Google Translate
- Text-to-Speech in multiple languages

### Personalized Learning
- Track user progress and quiz scores
- Recommend next lessons based on interests
- Identify weak areas for improvement

## 🔧 Environment Variables

### Backend (.env)
```env
DATABASE_URL=sqlite:///./vidyasarathi.db
SECRET_KEY=your-secret-key
DEBUG=True
```

## 📱 PWA Installation

The app can be installed as a native app:
1. Open in Chrome/Edge on mobile or desktop
2. Click "Install VidyaSarathi" in the menu
3. App will install and work offline

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - See LICENSE file for details

## 🙏 Acknowledgments

- Inspired by the need to bridge rural-urban educational gap
- Built with love for rural students in India

---

**Made with ❤️ for rural education in India 🇮🇳**

