"""
Sync Routes
Handles offline data synchronization
"""
from typing import List
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, SyncQueue
from app.schemas import SyncPushRequest, SyncPullRequest, SyncStatus
from app.auth import get_current_user

router = APIRouter(prefix="/api/sync", tags=["Sync"])


@router.get("/status", response_model=SyncStatus)
async def get_sync_status(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get sync status - number of pending changes
    """
    pending = db.query(SyncQueue).filter(
        SyncQueue.user_id == current_user.id,
        SyncQueue.status == "pending"
    ).count()
    
    last_sync = db.query(SyncQueue).filter(
        SyncQueue.user_id == current_user.id,
        SyncQueue.status == "synced"
    ).order_by(SyncQueue.synced_at.desc()).first()
    
    return SyncStatus(
        pending_changes=pending,
        last_sync=last_sync.synced_at if last_sync else None,
        is_syncing=False
    )


@router.post("/push")
async def push_changes(
    request: SyncPushRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Push offline changes to server
    
    The client sends changes made while offline
    """
    synced_count = 0
    
    for change in request.changes:
        table_name = change.get("table")
        record_id = change.get("record_id")
        operation = change.get("operation")  # insert, update, delete
        data = change.get("data")
        
        # Process each change
        try:
            if operation == "delete":
                # Handle delete
                if table_name == "progress":
                    from app.models import Progress
                    record = db.query(Progress).filter(
                        Progress.id == record_id,
                        Progress.user_id == current_user.id
                    ).first()
                    if record:
                        db.delete(record)
            
            elif operation in ["insert", "update"]:
                # Handle insert/update
                if table_name == "progress":
                    from app.models import Progress
                    record = db.query(Progress).filter(
                        Progress.id == record_id,
                        Progress.user_id == current_user.id
                    ).first()
                    
                    if not record:
                        record = Progress(
                            id=record_id,
                            user_id=current_user.id,
                            **data
                        )
                        db.add(record)
                    else:
                        for key, value in data.items():
                            setattr(record, key, value)
            
            # Mark as synced
            synced_count += 1
            
        except Exception as e:
            print(f"Error syncing {table_name} {record_id}: {e}")
            continue
    
    db.commit()
    
    return {
        "message": f"Synced {synced_count} changes",
        "synced": synced_count,
        "failed": len(request.changes) - synced_count
    }


@router.get("/pull")
async def pull_changes(
    last_sync: str = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Pull server changes to client
    
    Returns data updated since last sync
    """
    from datetime import datetime
    
    # Parse last sync time
    last_sync_time = None
    if last_sync:
        try:
            last_sync_time = datetime.fromisoformat(last_sync)
        except:
            pass
    
    # Get user's data that changed since last sync
    changes = {}
    
    # Get progress changes
    from app.models import Progress
    progress_query = db.query(Progress).filter(
        Progress.user_id == current_user.id
    )
    
    if last_sync_time:
        progress_query = progress_query.filter(
            Progress.updated_at > last_sync_time
        )
    
    changes["progress"] = progress_query.all()
    
    # Get quiz attempts
    from app.models import QuizAttempt
    attempts_query = db.query(QuizAttempt).filter(
        QuizAttempt.user_id == current_user.id
    )
    
    if last_sync_time:
        attempts_query = attempts_query.filter(
            QuizAttempt.started_at > last_sync_time
        )
    
    changes["quiz_attempts"] = attempts_query.all()
    
    return {
        "last_sync": datetime.utcnow().isoformat(),
        "changes": changes
    }


@router.post("/clear-queue")
async def clear_sync_queue(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Clear the sync queue after successful sync
    """
    db.query(SyncQueue).filter(
        SyncQueue.user_id == current_user.id,
        SyncQueue.status == "pending"
    ).delete()
    
    db.commit()
    
    return {"message": "Sync queue cleared"}

