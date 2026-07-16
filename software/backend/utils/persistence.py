from sqlalchemy.orm import Session
from database import JobRecord, DocumentRecord, User
from datetime import datetime
import json

def log_audit(db: Session, user_id: int, action: str, resource_id: str, details: str = None):
    """
    Log an authorized action for security and compliance.
    In a real app, this would be a separate AuditLog table.
    For now, we can print it or log it to a file.
    """
    timestamp = datetime.utcnow().isoformat()
    log_entry = {
        "timestamp": timestamp,
        "user_id": user_id,
        "action": action,
        "resource_id": resource_id,
        "details": details
    }
    print(f"AUDIT_LOG: {json.dumps(log_entry)}")
    # In Phase 2, we will create a proper AuditLog table in database.py

def create_job_in_db(db: Session, job_id: str, user_id: int, job_type: str):
    new_job = JobRecord(
        id=job_id,
        user_id=user_id,
        status="PENDING",
        job_type=job_type
    )
    db.add(new_job)
    db.commit()

def update_job_status_db(db: Session, job_id: str, status: str, result: dict = None):
    job = db.query(JobRecord).filter(JobRecord.id == job_id).first()
    if job:
        job.status = status
        if status == "COMPLETED":
            job.completed_at = datetime.utcnow()
            job.result_json = result
        db.commit()

def record_document_db(db: Session, job_id: str, filename: str, file_hash: str):
    new_doc = DocumentRecord(
        job_id=job_id,
        filename=filename,
        file_hash=file_hash
    )
    db.add(new_doc)
    db.commit()
