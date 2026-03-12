"""
Quiz Management Routes
Handles quiz CRUD and quiz attempts
"""
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, Quiz, QuizQuestion, QuizAttempt
from app.schemas import (
    QuizCreate, QuizUpdate, QuizResponse, QuizWithQuestions,
    QuizQuestionCreate, QuizQuestionResponse,
    QuizSubmit, QuizAttemptResponse
)
from app.auth import get_current_user, require_role

router = APIRouter(prefix="/api/quizzes", tags=["Quizzes"])


@router.get("", response_model=List[QuizResponse])
async def list_quizzes(
    lesson_id: int = None,
    skip: int = 0,
    limit: int = 20,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    List all quizzes
    """
    query = db.query(Quiz)
    
    if lesson_id:
        query = query.filter(Quiz.lesson_id == lesson_id)
    
    return query.offset(skip).limit(limit).all()


@router.get("/{quiz_id}", response_model=QuizWithQuestions)
async def get_quiz(
    quiz_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get quiz with questions
    """
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()
    if not quiz:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quiz not found"
        )
    
    return quiz


@router.post("", response_model=QuizResponse, status_code=status.HTTP_201_CREATED)
async def create_quiz(
    quiz_data: QuizCreate,
    current_user: User = Depends(require_role("teacher", "admin")),
    db: Session = Depends(get_db)
):
    """
    Create a new quiz (teacher/admin only)
    """
    # Verify lesson exists
    from app.models import Lesson
    lesson = db.query(Lesson).filter(Lesson.id == quiz_data.lesson_id).first()
    if not lesson:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lesson not found"
        )
    
    # Create quiz
    quiz = Quiz(
        title=quiz_data.title,
        description=quiz_data.description,
        passing_score=quiz_data.passing_score,
        time_limit=quiz_data.time_limit,
        lesson_id=quiz_data.lesson_id
    )
    db.add(quiz)
    db.commit()
    db.refresh(quiz)
    
    # Add questions
    for q_data in quiz_data.questions:
        question = QuizQuestion(
            quiz_id=quiz.id,
            question_text=q_data.question_text,
            question_text_translated=q_data.question_text_translated,
            question_type=q_data.question_type,
            options=q_data.options,
            correct_answer=q_data.correct_answer,
            explanation=q_data.explanation,
            points=q_data.points,
            order_index=q_data.order_index
        )
        db.add(question)
    
    db.commit()
    
    return quiz


@router.post("/{quiz_id}/submit", response_model=QuizAttemptResponse)
async def submit_quiz(
    quiz_id: int,
    submission: QuizSubmit,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Submit quiz answers and get results
    """
    from datetime import datetime
    
    # Get quiz with questions
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()
    if not quiz:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quiz not found"
        )
    
    # Get questions
    questions = {q.id: q for q in quiz.questions}
    
    # Calculate score
    correct_count = 0
    total_points = 0
    
    for answer in submission.answers:
        question_id = answer.get("question_id")
        user_answer = answer.get("answer")
        
        if question_id in questions:
            question = questions[question_id]
            total_points += question.points
            
            # Check if answer is correct
            if question.correct_answer.get("value") == user_answer.get("value"):
                correct_count += question.points
    
    # Calculate percentage
    score = int((correct_count / total_points * 100) if total_points > 0 else 0)
    passed = score >= quiz.passing_score
    
    # Save attempt
    attempt = QuizAttempt(
        user_id=current_user.id,
        quiz_id=quiz_id,
        score=score,
        total_questions=len(questions),
        passed=passed,
        answers=submission.answers,
        completed_at=datetime.utcnow()
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)
    
    return QuizAttemptResponse(
        id=attempt.id,
        quiz_id=attempt.quiz_id,
        score=attempt.score,
        total_questions=attempt.total_questions,
        passed=attempt.passed,
        answers=attempt.answers,
        started_at=attempt.started_at,
        completed_at=attempt.completed_at
    )


@router.get("/{quiz_id}/attempts")
async def get_quiz_attempts(
    quiz_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get user's attempts for a quiz
    """
    attempts = db.query(QuizAttempt).filter(
        QuizAttempt.user_id == current_user.id,
        QuizAttempt.quiz_id == quiz_id
    ).order_by(QuizAttempt.started_at.desc()).all()
    
    return attempts


@router.delete("/{quiz_id}")
async def delete_quiz(
    quiz_id: int,
    current_user: User = Depends(require_role("teacher", "admin")),
    db: Session = Depends(get_db)
):
    """
    Delete a quiz (teacher/admin only)
    """
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()
    if not quiz:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quiz not found"
        )
    
    # Delete questions first
    db.query(QuizQuestion).filter(QuizQuestion.quiz_id == quiz_id).delete()
    
    # Delete attempts
    db.query(QuizAttempt).filter(QuizAttempt.quiz_id == quiz_id).delete()
    
    # Delete quiz
    db.delete(quiz)
    db.commit()
    
    return {"message": "Quiz deleted successfully"}

