"""
Lesson Management Routes
Handles lesson CRUD operations and content delivery
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, Lesson, Subject, Progress, Download
from fastapi import UploadFile, File
import os
import uuid
from app.schemas import (
    LessonCreate, LessonUpdate, LessonResponse, LessonListResponse, 
    DownloadRequest, DownloadResponse, FileUploadResponse
)
from app.auth import get_current_user

router = APIRouter(prefix="/api/lessons", tags=["Lessons"])


@router.post("/upload", response_model=FileUploadResponse)
async def upload_file(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Upload file for lesson content (video, thumbnail, docs)
    Teachers/Admins only. Max 100MB.
    """
    if current_user.role not in ["teacher", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only teachers and admins can upload files"
        )
    
    content = await file.read()
    if len(content) > 100 * 1024 * 1024:  # 100MB
        raise HTTPException(status_code=413, detail="File too large")
    
    upload_dir = os.path.join("..", "static", "uploads")
    os.makedirs(upload_dir, exist_ok=True)
    
    ext = file.filename.rsplit('.', 1)[1].lower() if '.' in file.filename else 'bin'
    filename = f'{uuid.uuid4()}.{ext}'
    filepath = os.path.join(upload_dir, filename)
    
    with open(filepath, "wb") as f:
        f.write(content)
    
    url = f'/static/uploads/{filename}'
    return FileUploadResponse(
        filename=filename,
        url=url,
        size=len(content),
        content_type=file.content_type or "application/octet-stream"
    )


@router.get("", response_model=List[LessonListResponse])
async def list_lessons(
    skip: int = 0,
    limit: int = 20,
    subject_id: int = None,
    grade_level: int = None,
    is_published: bool = True,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    List all lessons with optional filters
    
    - **skip**: Number of records to skip
    - **limit**: Maximum records to return
    - **subject_id**: Filter by subject
    - **grade_level**: Filter by grade (1-12)
    - **is_published**: Filter by publish status
    """
    query = db.query(Lesson)
    
    # Only show published lessons to students
    if current_user.role == "student":
        query = query.filter(Lesson.is_published == True)
    elif is_published is not None:
        query = query.filter(Lesson.is_published == is_published)
    
    if subject_id:
        query = query.filter(Lesson.subject_id == subject_id)
    if grade_level:
        query = query.filter(Lesson.grade_level == grade_level)
    
    lessons = query.order_by(Lesson.order_index).offset(skip).limit(limit).all()
    
    # Add additional info
    result = []
    for lesson in lessons:
        lesson_dict = LessonListResponse.from_orm(lesson)
        
        # Get subject name
        subject = db.query(Subject).filter(Subject.id == lesson.subject_id).first()
        lesson_dict.subject_name = subject.name if subject else None
        
        # Get user progress
        progress = db.query(Progress).filter(
            Progress.user_id == current_user.id,
            Progress.lesson_id == lesson.id
        ).first()
        lesson_dict.progress_status = progress.status if progress else None
        
        # Check if downloaded
        download = db.query(Download).filter(
            Download.user_id == current_user.id,
            Download.lesson_id == lesson.id
        ).first()
        lesson_dict.is_downloaded = True if download else False
        
        result.append(lesson_dict)
    
    return result


@router.get("/{lesson_id}", response_model=LessonResponse)
async def get_lesson(
    lesson_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get lesson by ID
    """
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lesson not found"
        )
    
    # Check if user has access
    if current_user.role == "student" and not lesson.is_published:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Lesson not available"
        )
    
    return lesson


@router.post("", response_model=LessonResponse, status_code=status.HTTP_201_CREATED)
async def create_lesson(
    lesson_data: LessonCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Create a new lesson
    
    Requires teacher or admin role
    """
    if current_user.role not in ["teacher", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only teachers and admins can create lessons"
        )
    
    # Verify subject exists
    subject = db.query(Subject).filter(Subject.id == lesson_data.subject_id).first()
    if not subject:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subject not found"
        )
    
    lesson = Lesson(
        **lesson_data.model_dump(),
        created_by=current_user.id
    )
    db.add(lesson)
    db.commit()
    db.refresh(lesson)
    
    return lesson


@router.put("/{lesson_id}", response_model=LessonResponse)
async def update_lesson(
    lesson_id: int,
    lesson_data: LessonUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Update a lesson
    
    Requires teacher or admin role
    """
    if current_user.role not in ["teacher", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only teachers and admins can update lessons"
        )
    
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lesson not found"
        )
    
    # Update fields
    update_data = lesson_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(lesson, field, value)
    
    db.commit()
    db.refresh(lesson)
    
    return lesson


@router.delete("/{lesson_id}")
async def delete_lesson(
    lesson_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Delete a lesson
    
    Requires admin role or lesson creator
    """
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lesson not found"
        )
    
    # Allow delete if admin or creator
    if current_user.role != "admin" and lesson.created_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this lesson"
        )
    
    db.delete(lesson)
    db.commit()
    
    return {"message": "Lesson deleted successfully"}


@router.post("/{lesson_id}/download", response_model=DownloadResponse)
async def download_lesson(
    lesson_id: int,
    download_data: DownloadRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Mark lesson for offline download
    
    The frontend will handle the actual file download
    """
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lesson not found"
        )
    
    # Check if already downloaded
    existing = db.query(Download).filter(
        Download.user_id == current_user.id,
        Download.lesson_id == lesson_id,
        Download.content_type == download_data.content_type
    ).first()
    
    if existing:
        return existing
    
    # Create download record
    download = Download(
        user_id=current_user.id,
        lesson_id=lesson_id,
        content_type=download_data.content_type,
        file_path=f"/downloads/{current_user.id}/lesson_{lesson_id}.mp4",
        file_size=0  # Will be updated by frontend
    )
    db.add(download)
    db.commit()
    db.refresh(download)
    
    return download


@router.get("/{lesson_id}/content")
async def get_lesson_content(
    lesson_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get lesson content including video URL
    Updates progress to in_progress
    """
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lesson not found"
        )
    
    # Update progress to in_progress
    progress = db.query(Progress).filter(
        Progress.user_id == current_user.id,
        Progress.lesson_id == lesson_id
    ).first()
    
    if not progress:
        progress = Progress(
            user_id=current_user.id,
            lesson_id=lesson_id,
            status="in_progress"
        )
        db.add(progress)
    else:
        progress.status = "in_progress"
    
    db.commit()
    
    return {
        "id": lesson.id,
        "title": lesson.title,
        "content": lesson.content,
        "video_url": lesson.video_url,
        "thumbnail": lesson.thumbnail,
        "video_duration": lesson.video_duration
    }

