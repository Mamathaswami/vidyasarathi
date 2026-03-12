"""
Recommendation Service
Provides personalized learning recommendations based on user progress
"""

from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List

from app.models import User, Lesson, Progress, Subject, QuizAttempt


def get_recommendations(user_id: int, limit: int = 5, db: Session = None) -> List[Lesson]:
    """
    Get personalized lesson recommendations for a user
    
    Args:
        user_id: User ID
        limit: Maximum number of recommendations
        db: Database session
    
    Returns:
        List of recommended lessons
    """
    if not db:
        return []
    
    # Get user's completed lessons
    completed_progress = db.query(Progress).filter(
        Progress.user_id == user_id,
        Progress.status == "completed"
    ).all()
    
    completed_lesson_ids = [p.lesson_id for p in completed_progress]
    
    # Get user's in-progress lessons
    in_progress = db.query(Progress).filter(
        Progress.user_id == user_id,
        Progress.status == "in_progress"
    ).all()
    
    in_progress_lesson_ids = [p.lesson_id for p in in_progress]
    
    # Get subjects user has engaged with
    completed_lessons = db.query(Lesson).filter(
        Lesson.id.in_(completed_lesson_ids)
    ).all() if completed_lesson_ids else []
    
    engaged_subject_ids = list(set([l.subject_id for l in completed_lessons]))
    engaged_grade_levels = list(set([l.grade_level for l in completed_lessons if l.grade_level]))
    
    # Build recommendation query
    query = db.query(Lesson).filter(
        Lesson.is_published == True
    )
    
    # Exclude already completed lessons
    if completed_lesson_ids:
        query = query.filter(~Lesson.id.in_(completed_lesson_ids))
    
    # Prioritize: 1. In-progress lessons' next lessons, 2. Same subjects, 3. Same grade
    recommendations = query.order_by(
        # First: lessons from subjects user has engaged with
        func.case(
            (Lesson.subject_id.in_(engaged_subject_ids), 1),
            else_=2
        ),
        # Then: lessons from user's current grade level
        func.case(
            (Lesson.grade_level.in_(engaged_grade_levels), 1),
            else_=2
        ),
        # Then: order by index
        Lesson.order_index
    ).limit(limit).all()
    
    # If not enough recommendations, get more from other subjects
    if len(recommendations) < limit:
        additional = db.query(Lesson).filter(
            Lesson.is_published == True,
            ~Lesson.id.in_(completed_lesson_ids + [l.id for l in recommendations])
        ).order_by(Lesson.grade_level, Lesson.order_index).limit(limit - len(recommendations)).all()
        
        recommendations.extend(additional)
    
    return recommendations


def get_next_lesson(user_id: int, db: Session) -> Lesson:
    """
    Get the next lesson for a user to continue learning
    
    Args:
        user_id: User ID
        db: Database session
    
    Returns:
        Next lesson to learn
    """
    # Get user's current grade level based on progress
    user_progress = db.query(Progress).filter(
        Progress.user_id == user_id
    ).order_by(Progress.updated_at.desc()).first()
    
    if user_progress:
        current_lesson = db.query(Lesson).filter(
            Lesson.id == user_progress.lesson_id
        ).first()
        
        if current_lesson:
            # Get next lesson in same subject
            next_lesson = db.query(Lesson).filter(
                Lesson.subject_id == current_lesson.subject_id,
                Lesson.grade_level == current_lesson.grade_level,
                Lesson.order_index > current_lesson.order_index,
                Lesson.is_published == True
            ).first()
            
            if next_lesson:
                return next_lesson
    
    # Fallback: get first incomplete lesson
    completed_lesson_ids = [p.lesson_id for p in db.query(Progress).filter(
        Progress.user_id == user_id,
        Progress.status == "completed"
    ).all()]
    
    next_lesson = db.query(Lesson).filter(
        Lesson.is_published == True,
        ~Lesson.id.in_(completed_lesson_ids) if completed_lesson_ids else True
    ).order_by(Lesson.grade_level, Lesson.order_index).first()
    
    return next_lesson


def get_weak_areas(user_id: int, db: Session) -> dict:
    """
    Identify areas where user needs improvement
    
    Args:
        user_id: User ID
        db: Database session
    
    Returns:
        Dictionary of weak areas by subject
    """
    # Get quiz attempts
    attempts = db.query(QuizAttempt).filter(
        QuizAttempt.user_id == user_id,
        QuizAttempt.passed == False
    ).all()
    
    # Group by quiz/lesson to find weak subjects
    weak_subjects = {}
    
    for attempt in attempts:
        from app.models import Quiz, Lesson
        
        quiz = db.query(Quiz).filter(Quiz.id == attempt.quiz_id).first()
        if quiz:
            lesson = db.query(Lesson).filter(Lesson.id == quiz.lesson_id).first()
            if lesson:
                if lesson.subject_id not in weak_subjects:
                    weak_subjects[lesson.subject_id] = {
                        'subject_id': lesson.subject_id,
                        'failed_attempts': 0,
                        'average_score': []
                    }
                weak_subjects[lesson.subject_id]['failed_attempts'] += 1
                weak_subjects[lesson.subject_id]['average_score'].append(attempt.score)
    
    # Calculate average scores
    for subject_id, data in weak_subjects.items():
        if data['average_score']:
            data['average_score'] = sum(data['average_score']) / len(data['average_score'])
    
    return weak_subjects


def get_learning_streak(user_id: int, db: Session) -> int:
    """
    Calculate user's learning streak (consecutive days)
    
    Args:
        user_id: User ID
        db: Database session
    
    Returns:
        Number of consecutive learning days
    """
    from datetime import datetime, timedelta
    
    # Get all progress entries sorted by date
    progress = db.query(Progress).filter(
        Progress.user_id == user_id
    ).order_by(Progress.updated_at.desc()).all()
    
    if not progress:
        return 0
    
    # Group by date
    learning_dates = set()
    for p in progress:
        if p.updated_at:
            date = p.updated_at.date()
            learning_dates.add(date)
    
    # Count consecutive days from today
    streak = 0
    current_date = datetime.now().date()
    
    while current_date in learning_dates or (current_date - timedelta(days=1)) in learning_dates:
        if current_date in learning_dates:
            streak += 1
        current_date -= timedelta(days=1)
    
    return streak

