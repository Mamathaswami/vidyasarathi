"""
SQLAlchemy Database Models for VidyaSarathi
"""
from sqlalchemy import Column, Integer, String, Text, Boolean, ForeignKey, DateTime, JSON, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class User(Base):
    """User model for students, teachers, and admins"""
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    email = Column(String(100), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(100))
    role = Column(String(20), default="student")  # student, teacher, admin
    language = Column(String(20), default="en")  # en, hi, te, ta, kn, etc.
    profile_image = Column(String(255))
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Relationships
    progress = relationship("Progress", back_populates="user")
    quiz_attempts = relationship("QuizAttempt", back_populates="user")
    downloads = relationship("Download", back_populates="user")
    chat_history = relationship("ChatHistory", back_populates="user")
    lessons_created = relationship("Lesson", back_populates="creator")
    
    def __repr__(self):
        return f"<User {self.username} ({self.role})>"


class Subject(Base):
    """Subject/Course model"""
    __tablename__ = "subjects"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    name_hi = Column(String(100))  # Hindi
    name_te = Column(String(100))  # Telugu
    name_ta = Column(String(100))  # Tamil
    name_kn = Column(String(100))  # Kannada
    description = Column(Text)
    icon = Column(String(50))  # Icon name
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    lessons = relationship("Lesson", back_populates="subject")
    
    def __repr__(self):
        return f"<Subject {self.name}>"


class Lesson(Base):
    """Lesson model"""
    __tablename__ = "lessons"
    
    id = Column(Integer, primary_key=True, index=True)
    subject_id = Column(Integer, ForeignKey("subjects.id"))
    title = Column(String(200), nullable=False)
    title_translated = Column(JSON)  # {"hi": "...", "te": "..."}
    description = Column(Text)
    description_translated = Column(JSON)
    content = Column(Text)
    content_translated = Column(JSON)
    video_url = Column(String(500))
    video_duration = Column(Integer)  # seconds
    thumbnail = Column(String(500))
    grade_level = Column(Integer)  # 1-12
    order_index = Column(Integer, default=0)
    is_premium = Column(Boolean, default=False)
    created_by = Column(Integer, ForeignKey("users.id"))
    is_published = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Relationships
    subject = relationship("Subject", back_populates="lessons")
    creator = relationship("User", back_populates="lessons_created")
    quizzes = relationship("Quiz", back_populates="lesson")
    progress = relationship("Progress", back_populates="lesson")
    downloads = relationship("Download", back_populates="lesson")
    
    def __repr__(self):
        return f"<Lesson {self.title}>"


class Quiz(Base):
    """Quiz model"""
    __tablename__ = "quizzes"
    
    id = Column(Integer, primary_key=True, index=True)
    lesson_id = Column(Integer, ForeignKey("lessons.id"))
    title = Column(String(200), nullable=False)
    description = Column(Text)
    passing_score = Column(Integer, default=40)
    time_limit = Column(Integer)  # minutes, NULL for no limit
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    lesson = relationship("Lesson", back_populates="quizzes")
    questions = relationship("QuizQuestion", back_populates="quiz", order_by="QuizQuestion.order_index")
    attempts = relationship("QuizAttempt", back_populates="quiz")
    
    def __repr__(self):
        return f"<Quiz {self.title}>"


class QuizQuestion(Base):
    """Quiz question model"""
    __tablename__ = "quiz_questions"
    
    id = Column(Integer, primary_key=True, index=True)
    quiz_id = Column(Integer, ForeignKey("quizzes.id"))
    question_text = Column(Text, nullable=False)
    question_text_translated = Column(JSON)
    question_type = Column(String(20))  # multiple_choice, true_false, fill_blank
    options = Column(JSON)  # Array of options
    correct_answer = Column(JSON)
    explanation = Column(Text)
    points = Column(Integer, default=1)
    order_index = Column(Integer, default=0)
    
    # Relationships
    quiz = relationship("Quiz", back_populates="questions")
    
    def __repr__(self):
        return f"<QuizQuestion {self.id}>"


class Progress(Base):
    """User progress tracking"""
    __tablename__ = "progress"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    lesson_id = Column(Integer, ForeignKey("lessons.id"))
    status = Column(String(20), default="not_started")  # not_started, in_progress, completed
    watch_time = Column(Integer, default=0)  # seconds watched
    score = Column(Integer)  # Quiz score if applicable
    completed_at = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Relationships
    user = relationship("User", back_populates="progress")
    lesson = relationship("Lesson", back_populates="progress")
    
    # Unique constraint
    __table_args__ = (
        {'sqlite_autoincrement': True},
    )
    
    def __repr__(self):
        return f"<Progress user={self.user_id} lesson={self.lesson_id} status={self.status}>"


class QuizAttempt(Base):
    """Quiz attempt records"""
    __tablename__ = "quiz_attempts"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    quiz_id = Column(Integer, ForeignKey("quizzes.id"))
    score = Column(Integer)
    total_questions = Column(Integer)
    passed = Column(Boolean)
    answers = Column(JSON)
    started_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True))
    
    # Relationships
    user = relationship("User", back_populates="quiz_attempts")
    quiz = relationship("Quiz", back_populates="attempts")
    
    def __repr__(self):
        return f"<QuizAttempt user={self.user_id} quiz={self.quiz_id} score={self.score}>"


class Download(Base):
    """Offline download tracking"""
    __tablename__ = "downloads"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    lesson_id = Column(Integer, ForeignKey("lessons.id"))
    content_type = Column(String(20))  # video, document, quiz
    file_path = Column(String(500))
    file_size = Column(Integer)
    downloaded_at = Column(DateTime(timezone=True), server_default=func.now())
    last_accessed = Column(DateTime(timezone=True))
    
    # Relationships
    user = relationship("User", back_populates="downloads")
    lesson = relationship("Lesson", back_populates="downloads")
    
    def __repr__(self):
        return f"<Download user={self.user_id} lesson={self.lesson_id}>"


class ChatHistory(Base):
    """AI Chatbot conversation history"""
    __tablename__ = "chat_history"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    message = Column(Text, nullable=False)
    response = Column(Text, nullable=False)
    language = Column(String(20))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    user = relationship("User", back_populates="chat_history")
    
    def __repr__(self):
        return f"<ChatHistory user={self.user_id}>"


class SyncQueue(Base):
    """Offline sync queue for pending changes"""
    __tablename__ = "sync_queue"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    table_name = Column(String(50), nullable=False)
    record_id = Column(Integer, nullable=False)
    operation = Column(String(20))  # insert, update, delete
    data = Column(JSON)
    status = Column(String(20), default="pending")  # pending, synced, failed
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    synced_at = Column(DateTime(timezone=True))
    
    def __repr__(self):
        return f"<SyncQueue {self.table_name} {self.operation} ({self.status})>"

