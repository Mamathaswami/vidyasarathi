"""
Pydantic Schemas for API Request/Response Models
"""
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Any, Dict
from datetime import datetime
from enum import Enum


class UserRole(str, Enum):
    student = "student"
    teacher = "teacher"
    admin = "admin"


class UserLanguage(str, Enum):
    en = "en"
    hi = "hi"
    te = "te"
    ta = "ta"
    kn = "kn"
    ml = "ml"
    mr = "mr"
    gu = "gu"
    bn = "bn"
    orr = "or"


# User Schemas
class UserBase(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    full_name: Optional[str] = None
    role: UserRole = UserRole.student
    language: UserLanguage = UserLanguage.en


class UserCreate(UserBase):
    password: str = Field(..., min_length=6)


class UserLogin(BaseModel):
    username: str
    password: str


class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    language: Optional[UserLanguage] = None


class UserResponse(UserBase):
    id: int
    is_active: bool = True
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: Optional[int] = None
    username: Optional[str] = None


# Subject Schemas
class SubjectBase(BaseModel):
    name: str
    description: Optional[str] = None
    icon: Optional[str] = None


class SubjectCreate(SubjectBase):
    pass


class SubjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    icon: Optional[str] = None


class SubjectResponse(SubjectBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# Lesson Schemas
class LessonBase(BaseModel):
    title: str
    content: Optional[str] = None
    video_url: Optional[str] = None
    duration: Optional[int] = None


class LessonCreate(LessonBase):
    subject_id: int
    order: int = 0


class LessonUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    video_url: Optional[str] = None
    duration: Optional[int] = None
    is_published: Optional[bool] = None


class LessonResponse(LessonBase):
    id: int
    subject_id: int
    order_index: int
    created_at: datetime

    class Config:
        from_attributes = True


class LessonListResponse(LessonResponse):
    subject_name: Optional[str] = None
    progress_status: Optional[str] = None
    is_downloaded: bool = False
    order: Optional[int] = None  # Alias for order_index


# Download Schemas
class DownloadRequest(BaseModel):
    content_type: str = "video"


class DownloadResponse(BaseModel):
    id: int
    user_id: int
    lesson_id: int
    content_type: str
    file_path: str
    file_size: int
    downloaded_at: datetime

    class Config:
        from_attributes = True


# Quiz Schemas
class QuestionBase(BaseModel):
    question: str
    options: List[str]
    correct_answer: int
    explanation: Optional[str] = None


class QuestionCreate(QuestionBase):
    pass


class QuestionResponse(QuestionBase):
    id: int
    lesson_id: int

    class Config:
        from_attributes = True


class QuizQuestionCreate(BaseModel):
    question_text: str
    question_text_translated: Optional[str] = None
    question_type: str = "multiple_choice"
    options: List[Dict[str, Any]]
    correct_answer: Dict[str, Any]
    explanation: Optional[str] = None
    points: int = 1
    order_index: int = 0


class QuizQuestionResponse(BaseModel):
    id: int
    quiz_id: int
    question_text: str
    question_text_translated: Optional[str] = None
    question_type: str
    options: List[Dict[str, Any]]
    explanation: Optional[str] = None
    points: int
    order_index: int

    class Config:
        from_attributes = True


class QuizBase(BaseModel):
    title: str
    description: Optional[str] = None
    passing_score: int = 60


class QuizCreate(QuizBase):
    lesson_id: int
    questions: List[QuizQuestionCreate]
    time_limit: Optional[int] = None


class QuizUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    passing_score: Optional[int] = None
    time_limit: Optional[int] = None


class QuizResponse(QuizBase):
    id: int
    lesson_id: int
    time_limit: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


class QuizWithQuestions(QuizResponse):
    questions: List[QuizQuestionResponse] = []


class QuizSubmit(BaseModel):
    answers: List[Dict[str, Any]]


class QuizAttemptResponse(BaseModel):
    id: int
    quiz_id: int
    score: int
    total_questions: int
    passed: bool
    answers: List[Dict[str, Any]]
    started_at: datetime
    completed_at: datetime

    class Config:
        from_attributes = True


# Progress Schemas
class ProgressBase(BaseModel):
    lesson_id: int
    status: str = "not_started"
    watch_time: Optional[int] = 0


class ProgressCreate(BaseModel):
    lesson_id: int
    status: Optional[str] = "not_started"
    watch_time: Optional[int] = 0


class ProgressUpdate(BaseModel):
    status: Optional[str] = None
    watch_time: Optional[int] = None
    completed_at: Optional[datetime] = None


class ProgressResponse(ProgressBase):
    id: int
    user_id: int
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class ProgressStats(BaseModel):
    total_lessons: int
    completed_lessons: int
    in_progress_lessons: int
    total_quizzes: int
    passed_quizzes: int
    average_score: float
    total_watch_time: int


class QuizAttemptBase(BaseModel):
    quiz_id: int
    score: int
    total_questions: int
    answers: List[Dict[str, Any]]


class QuizAttemptResponseFull(QuizAttemptBase):
    id: int
    user_id: int
    passed: bool
    attempted_at: datetime

    class Config:
        from_attributes = True


# AI Service Schemas
class TranslationRequest(BaseModel):
    text: str
    source_lang: str = "en"
    target_lang: str = "hi"


class TranslationResponse(BaseModel):
    original_text: str
    translated_text: str
    source_lang: str
    target_lang: str


class TTSRequest(BaseModel):
    text: str
    language: str = "en"
    voice_id: Optional[str] = None
    speed: float = 1.0


class TTSResponse(BaseModel):
    audio_base64: str
    language: str


class ChatRequest(BaseModel):
    message: str
    language: str = "en"
    context: Optional[Dict[str, Any]] = None


class ChatResponse(BaseModel):
    response: str
    language: str
    suggestions: List[str] = []


class RecommendationRequest(BaseModel):
    user_id: int
    subject_id: Optional[int] = None
    limit: int = 5


class RecommendationResponse(BaseModel):
    lessons: List[LessonListResponse]
    quizzes: List[QuizResponse]
    reason: Optional[str] = None


# Sync Schemas
class SyncChange(BaseModel):
    table: str
    record_id: int
    operation: str
    data: Optional[Dict[str, Any]] = None


class SyncPushRequest(BaseModel):
    changes: List[SyncChange]


class SyncPullRequest(BaseModel):
    last_sync: Optional[datetime] = None


class FileUploadResponse(BaseModel):
    filename: str
    url: str
    size: int
    content_type: str


class SyncStatus(BaseModel):
    pending_changes: int
    last_sync: Optional[datetime] = None
    is_syncing: bool = False


class SyncResponse(BaseModel):
    success: bool
    message: str
    synced_at: datetime

