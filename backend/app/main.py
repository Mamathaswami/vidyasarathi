"""
VidyaSarathi - AI-Powered Rural Literacy Platform
FastAPI Main Application Entry Point
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import settings
from app.database import init_db
from app.routers import auth, users, subjects, lessons, quizzes, progress, ai, sync

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan events"""
    # Startup
    print("Starting VidyaSarathi Backend...")
    init_db()
    print("Database initialized!")
    yield
    # Shutdown
    print("Shutting down VidyaSarathi Backend...")


# Create FastAPI application
app = FastAPI(
    title=settings.APP_NAME,
    description="AI-Powered Rural Literacy Platform - Bridging the educational gap",
    version=settings.APP_VERSION,
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(subjects.router)
app.include_router(lessons.router)
app.include_router(quizzes.router)
app.include_router(progress.router)
app.include_router(ai.router)
app.include_router(sync.router)

# Static files for uploads
from fastapi.staticfiles import StaticFiles
app.mount("/static", StaticFiles(directory="static"), name="static")


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "description": "AI-Powered Rural Literacy Platform",
        "endpoints": {
            "docs": "/docs",
            "redoc": "/redoc"
        }
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION
    }


# ==================== SEED DATA ====================

def seed_data():
    """Seed initial data for development"""
    from app.database import SessionLocal
    from app.models import User, Subject, Lesson, Quiz, QuizQuestion
    from app.auth import get_password_hash
    
    db = SessionLocal()
    
    try:
        # Check if data exists
        if db.query(Lesson).count() > 5:
            print("Database already seeded with enough lessons!")
            return
        
        # Create admin user
        admin = User(
            username="admin",
            email="admin@vidyasarathi.org",
            password_hash=get_password_hash("admin123"),
            full_name="System Admin",
            role="admin",
            language="en",
            is_active=True
        )
        db.add(admin)
        
        # Create teacher user
        teacher = User(
            username="teacher",
            email="teacher@vidyasarathi.org",
            password_hash=get_password_hash("teacher123"),
            full_name="Teacher Sharma",
            role="teacher",
            language="hi",
            is_active=True
        )
        db.add(teacher)
        
        # Create student user
        student = User(
            username="student",
            email="student@vidyasarathi.org",
            password_hash=get_password_hash("student123"),
            full_name="Ravi Kumar",
            role="student",
            language="hi",
            is_active=True
        )
        db.add(student)
        
        # Create subjects
        subjects_data = [
            {"name": "Mathematics", "name_hi": "गणित", "name_te": "గణితం", "name_ta": "கணிதம்", "name_kn": "ಗಣಿತ", "icon": "🔢", "description": "Learn numbers, algebra, geometry and more"},
            {"name": "Science", "name_hi": "विज्ञान", "name_te": "、科学", "name_ta": "அறிவியல்", "name_kn": "ವಿಜ್ಞಾನ", "icon": "🔬", "description": "Explore physics, chemistry, and biology"},
            {"name": "English", "name_hi": "अंग्रेज़ी", "name_te": "English", "name_ta": "ஆங்கிலம்", "name_kn": "ಇಂಗ್ಲಿಷ್", "icon": "📖", "description": "Master reading, writing, and grammar"},
            {"name": "Hindi", "name_hi": "हिंदी", "name_te": "हिंदी", "name_ta": "தமிழ்", "name_kn": "ಹಿಂದಿ", "icon": "📝", "description": "Learn Hindi language and literature"},
        ]
        
        for sub in subjects_data:
            subject = Subject(**sub)
            db.add(subject)
        
        db.commit()
        
        # Get subject IDs
        math = db.query(Subject).filter(Subject.name == "Mathematics").first()
        science = db.query(Subject).filter(Subject.name == "Science").first()
        
        # Create sample lessons
        lessons_data = [
            {
                "subject_id": math.id,
                "title": "Introduction to Numbers",
                "title_translated": {"hi": "संख्याओं का परिचय", "te": "సంఖ్యలకు పరిచय", "ta": "எண்களுக்கு அறிமுகம்"},
                "description": "Learn about counting numbers from 1 to 100",
                "description_translated": {"hi": "1 से 100 तक गिनती सीखें"},
                "content": """# Introduction to Numbers

Numbers are the foundation of mathematics. Let's learn about counting numbers!

## What are Numbers?
Numbers are used to count things around us. We use numbers every day:
- Counting apples
- Telling time
- Measuring things
- And much more!

## Numbers 1 to 10
1 - One
2 - Two
3 - Three
4 - Four
5 - Five
6 - Six
7 - Seven
8 - Eight
9 - Nine
10 - Ten

## Practice
Try counting the objects around you!
""",
                "grade_level": 1,
                "order_index": 1,
                "is_published": True,
                "created_by": teacher.id
            },
            {
                "subject_id": math.id,
                "title": "Basic Addition",
                "title_translated": {"hi": "जोड़ना", "te": "కూडత్", "ta": "கூடுதல்"},
                "description": "Learn how to add numbers together",
                "grade_level": 1,
                "order_index": 2,
                "is_published": True,
                "created_by": teacher.id
            },
            {
                "subject_id": science.id,
                "title": "The Solar System",
                "title_translated": {"hi": "सौर मंडल", "te": "సౌర వ్యవస్థ", "ta": "சூரிய மண்டலம்"},
                "description": "Learn about planets in our solar system",
                "content": """# The Solar System

Our solar system consists of the Sun and eight planets that revolve around it.

## The Sun
The Sun is a star at the center of our solar system. It gives us light and heat.

## Planets (in order from the Sun):
1. Mercury
2. Venus
3. Earth
4. Mars
5. Jupiter
6. Saturn
7. Uranus
8. Neptune

## Fun Facts:
- Earth is our home planet
- Jupiter is the largest planet
- Saturn has beautiful rings
""",
                "grade_level": 4,
                "order_index": 1,
                "is_published": True,
                "created_by": teacher.id
            }
        ]
        
        for lesson_data in lessons_data:
            lesson = Lesson(**lesson_data)
            db.add(lesson)
        
        db.commit()
        
        # Create a quiz for the first lesson
        first_lesson = db.query(Lesson).first()
        if first_lesson:
            quiz = Quiz(
                lesson_id=first_lesson.id,
                title=f"Quiz: {first_lesson.title}",
                description="Test your knowledge about numbers",
                passing_score=40
            )
            db.add(quiz)
            db.commit()
            
            # Add questions
            questions_data = [
                {
                    "question_text": "How many digits are there from 1 to 10?",
                    "options": [
                        {"label": "8", "value": "A"},
                        {"label": "9", "value": "B"},
                        {"label": "10", "value": "C"},
                        {"label": "11", "value": "D"}
                    ],
                    "correct_answer": {"value": "C"},
                    "explanation": "There are 10 numbers from 1 to 10.",
                    "points": 1,
                    "order_index": 1
                },
                {
                    "question_text": "What number comes after 5?",
                    "options": [
                        {"label": "4", "value": "A"},
                        {"label": "5", "value": "B"},
                        {"label": "6", "value": "C"},
                        {"label": "7", "value": "D"}
                    ],
                    "correct_answer": {"value": "C"},
                    "explanation": "6 comes after 5 in counting.",
                    "points": 1,
                    "order_index": 2
                },
                {
                    "question_text": "Which is the smallest number?",
                    "options": [
                        {"label": "1", "value": "A"},
                        {"label": "0", "value": "B"},
                        {"label": "2", "value": "C"},
                        {"label": "3", "value": "D"}
                    ],
                    "correct_answer": {"value": "B"},
                    "explanation": "0 is the smallest number.",
                    "points": 1,
                    "order_index": 3
                }
            ]
            
            for q_data in questions_data:
                q_data["quiz_id"] = quiz.id
                q_data["question_type"] = "multiple_choice"
                question = QuizQuestion(**q_data)
                db.add(question)
            
            db.commit()
        
        print("Database seeded successfully!")
        
    except Exception as e:
        print(f"Error seeding data: {e}")
        db.rollback()
    finally:
        db.close()


# Seed data on startup
seed_data()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

