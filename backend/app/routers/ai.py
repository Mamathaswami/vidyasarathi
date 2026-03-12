"""
AI Services Routes
Handles translation, TTS, chatbot, and recommendations
"""
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, ChatHistory, Lesson, Progress, Subject
from app.schemas import (
    TranslationRequest, TranslationResponse,
    TTSRequest, TTSResponse,
    ChatRequest, ChatResponse,
    RecommendationRequest, RecommendationResponse,
    LessonListResponse
)
from app.auth import get_current_user
from app.services.translation import translate_text
from app.services.tts import generate_speech
from app.services.chatbot import get_chatbot_response
from app.services.recommendation import get_recommendations

router = APIRouter(prefix="/api/ai", tags=["AI Services"])


@router.post("/translate", response_model=TranslationResponse)
async def translate(
    request: TranslationRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Translate text between languages
    
    Supported languages: en, hi, te, ta, kn, bn, mr, gu
    """
    try:
        translated_text = translate_text(
            request.text,
            request.source_lang,
            request.target_lang
        )
        
        return TranslationResponse(
            original_text=request.text,
            translated_text=translated_text,
            source_lang=request.source_lang,
            target_lang=request.target_lang
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Translation failed: {str(e)}"
        )


@router.post("/tts", response_model=TTSResponse)
async def text_to_speech(
    request: TTSRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Convert text to speech
    
    - **text**: Text to convert
    - **language**: Language code (en, hi, te, ta, kn)
    - **speed**: Speech speed (0.5, 1.0, 1.5, 2.0)
    """
    try:
        audio_base64 = generate_speech(
            request.text,
            request.language,
            request.speed
        )
        
        return TTSResponse(
            audio_base64=audio_base64,
            language=request.language
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"TTS generation failed: {str(e)}"
        )


@router.post("/chat", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Chat with AI tutor
    
    - **message**: User message
    - **language**: Language for response
    - **context**: Optional context (current lesson, topic, etc.)
    """
    try:
        # Get AI response
        response_text = get_chatbot_response(
            request.message,
            request.language,
            request.context
        )
        
        # Save to chat history
        chat_history = ChatHistory(
            user_id=current_user.id,
            message=request.message,
            response=response_text,
            language=request.language
        )
        db.add(chat_history)
        db.commit()
        
        # Generate suggestions
        suggestions = [
            "Can you explain this in simpler terms?",
            "Give me another example",
            "What related topics should I learn next?"
        ]
        
        return ChatResponse(
            response=response_text,
            language=request.language,
            suggestions=suggestions
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Chat failed: {str(e)}"
        )


@router.get("/chat/history")
async def get_chat_history(
    limit: int = 20,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get user's chat history with AI tutor
    """
    history = db.query(ChatHistory).filter(
        ChatHistory.user_id == current_user.id
    ).order_by(
        ChatHistory.created_at.desc()
    ).limit(limit).all()
    
    return history


@router.get("/next-lesson")
@router.get("/recommendations/next")
async def get_next_lesson(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get the next recommended lesson for the user
    """
    try:
        # Get user's completed lessons
        completed_progress = db.query(Progress).filter(
            Progress.user_id == current_user.id,
            Progress.status == "completed"
        ).all()
        
        completed_lesson_ids = [p.lesson_id for p in completed_progress]
        
        # Get first incomplete lesson
        next_lesson = db.query(Lesson).filter(
            Lesson.is_published == True,
            ~Lesson.id.in_(completed_lesson_ids) if completed_lesson_ids else True
        ).order_by(
            Lesson.grade_level, Lesson.order_index
        ).first()
        
        if not next_lesson:
            return {"lesson": None, "message": "All lessons completed!"}
        
        # Get subject name
        subject = db.query(Subject).filter(Subject.id == next_lesson.subject_id).first()
        
        return {
            "lesson": {
                "id": next_lesson.id,
                "title": next_lesson.title,
                "subject_name": subject.name if subject else None,
                "grade_level": next_lesson.grade_level
            },
            "message": "Continue your learning journey!"
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get next lesson: {str(e)}"
        )


@router.get("/recommendations", response_model=RecommendationResponse)
async def get_recommended_lessons(
    limit: int = 5,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get personalized lesson recommendations
    """
    try:
        recommendations = get_recommendations(
            current_user.id,
            limit,
            db
        )
        
        # Convert to response format
        lessons = []
        for lesson in recommendations:
            subject = db.query(Subject).filter(Subject.id == lesson.subject_id).first()
            lessons.append(LessonListResponse(
                id=lesson.id,
                subject_id=lesson.subject_id,
                title=lesson.title,
                title_translated=lesson.title_translated,
                description=lesson.description,
                description_translated=lesson.description_translated,
                content=lesson.content,
                content_translated=lesson.content_translated,
                video_url=lesson.video_url,
                video_duration=lesson.video_duration,
                thumbnail=lesson.thumbnail,
                grade_level=lesson.grade_level,
                order_index=lesson.order_index,
                is_premium=lesson.is_premium,
                created_by=lesson.created_by,
                is_published=lesson.is_published,
                created_at=lesson.created_at,
                updated_at=lesson.updated_at,
                subject_name=subject.name if subject else None,
                progress_status=None,
                is_downloaded=False
            ))
        
        return RecommendationResponse(
            lessons=lessons,
            reason="Based on your learning progress and interests"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get recommendations: {str(e)}"
        )

