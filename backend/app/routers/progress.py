"""
Progress Tracking Routes
Handles user learning progress and analytics
"""
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models import User, Progress, Lesson, QuizAttempt, Quiz, Lesson
from app.schemas import ProgressCreate, ProgressUpdate, ProgressResponse, ProgressStats
from app.auth import get_current_user

router = APIRouter(prefix="/api/progress", tags=["Progress"])


@router.get("", response_model=List[ProgressResponse])
async def get_user_progress(
    lesson_id: int = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get current user's progress
    """
    query = db.query(Progress).filter(Progress.user_id == current_user.id)
    
    if lesson_id:
        query = query.filter(Progress.lesson_id == lesson_id)
    
    return query.all()


@router.post("", response_model=ProgressResponse)
async def create_or_update_progress(
    progress_data: ProgressCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Create or update progress for a lesson
    """
    # Check if lesson exists
    lesson = db.query(Lesson).filter(Lesson.id == progress_data.lesson_id).first()
    if not lesson:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lesson not found"
        )
    
    # Check if progress exists
    progress = db.query(Progress).filter(
        Progress.user_id == current_user.id,
        Progress.lesson_id == progress_data.lesson_id
    ).first()
    
    if progress:
        # Update existing progress
        for field, value in progress_data.model_dump(exclude_unset=True).items():
            setattr(progress, field, value)
    else:
        # Create new progress
        progress = Progress(
            user_id=current_user.id,
            **progress_data.model_dump()
        )
        db.add(progress)
    
    db.commit()
    db.refresh(progress)
    
    return progress


@router.put("/{lesson_id}", response_model=ProgressResponse)
async def update_progress(
    lesson_id: int,
    progress_data: ProgressUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Update progress for a specific lesson
    """
    progress = db.query(Progress).filter(
        Progress.user_id == current_user.id,
        Progress.lesson_id == lesson_id
    ).first()
    
    if not progress:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Progress not found"
        )
    
    # Update fields
    update_data = progress_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(progress, field, value)
    
    db.commit()
    db.refresh(progress)
    
    return progress


@router.post("/{lesson_id}/complete", response_model=ProgressResponse)
async def mark_lesson_complete(
    lesson_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Mark a lesson as completed
    """
    from datetime import datetime
    
    # Check if lesson exists
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lesson not found"
        )
    
    # Get or create progress
    progress = db.query(Progress).filter(
        Progress.user_id == current_user.id,
        Progress.lesson_id == lesson_id
    ).first()
    
    if progress:
        progress.status = "completed"
        progress.completed_at = datetime.utcnow()
    else:
        progress = Progress(
            user_id=current_user.id,
            lesson_id=lesson_id,
            status="completed",
            completed_at=datetime.utcnow()
        )
        db.add(progress)
    
    db.commit()
    db.refresh(progress)
    
    return progress


@router.get("/stats", response_model=ProgressStats)
async def get_progress_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get user's learning statistics
    """
    # Get all progress for user
    all_progress = db.query(Progress).filter(
        Progress.user_id == current_user.id
    ).all()
    
    total_lessons = db.query(Lesson).filter(Lesson.is_published == True).count()
    completed_lessons = len([p for p in all_progress if p.status == "completed"])
    in_progress_lessons = len([p for p in all_progress if p.status == "in_progress"])
    
    # Get quiz stats
    quiz_attempts = db.query(QuizAttempt).filter(
        QuizAttempt.user_id == current_user.id
    ).all()
    
    total_quizzes = len(quiz_attempts)
    passed_quizzes = len([a for a in quiz_attempts if a.passed])
    
    # Calculate average score
    average_score = 0
    if quiz_attempts:
        total_score = sum([a.score or 0 for a in quiz_attempts])
        average_score = total_score / len(quiz_attempts)
    
    # Get total watch time
    total_watch_time = sum([p.watch_time or 0 for p in all_progress])
    
    return ProgressStats(
        total_lessons=total_lessons,
        completed_lessons=completed_lessons,
        in_progress_lessons=in_progress_lessons,
        total_quizzes=total_quizzes,
        passed_quizzes=passed_quizzes,
        average_score=average_score,
        total_watch_time=total_watch_time
    )


@router.get("/leaderboard")
async def get_leaderboard(
    limit: int = 10,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get learning leaderboard
    """
    # Get users with their completed lessons count
    results = db.query(
        User.id,
        User.username,
        User.full_name,
        func.count(Progress.id).label('completed_lessons')
    ).join(
        Progress, User.id == Progress.user_id
    ).filter(
        Progress.status == "completed"
    ).group_by(
        User.id, User.username, User.full_name
    ).order_by(
        func.count(Progress.id).desc()
    ).limit(limit).all()
    
    leaderboard = []
    for rank, row in enumerate(results, 1):
        leaderboard.append({
            "rank": rank,
            "user_id": row.id,
            "username": row.username,
            "full_name": row.full_name,
            "completed_lessons": row.completed_lessons
        })
    
    return leaderboard

