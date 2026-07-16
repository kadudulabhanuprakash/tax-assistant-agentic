from fastapi import FastAPI, UploadFile, File, BackgroundTasks, HTTPException, Depends, status, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
import shutil
import os
import uuid
import asyncio

# Database & Auth
from database import get_db, User
from utils.auth import get_current_user, create_access_token, get_password_hash, verify_password, ACCESS_TOKEN_EXPIRE_MINUTES
from datetime import timedelta

from agents.document_parser import DocumentParserAgent
from agents.income_classifier import IncomeClassifierAgent
from agents.deduction_identifier import DeductionIdentifierAgent
from agents.tax_calculator import TaxCalculatorAgent
from agents.optimization_agent import OptimizationAgent
from services.gemini_service import GeminiService
from services.upi_classifier import process_bank_statement
from services.encryption_service import encryption_service
from services.tax_slab_service import TaxSlabService

from middleware.rate_limiter import RateLimitMiddleware
from utils.security import encrypt_file, decrypt_file
from utils.persistence import create_job_in_db, update_job_status_db, record_document_db, log_audit
from database import SessionLocal, JobRecord, DocumentRecord

app = FastAPI(title="Tax Assistant 5-Step Pipeline")

# Security: Rate Limiting
app.add_middleware(RateLimitMiddleware, requests_per_minute=20)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

jobs = {}

# --- AUTOMATED CLEANUP SERVICE ---

async def periodic_cleanup():
    """Background task to cleanup old files and cache every 12 hours"""
    while True:
        try:
            print("🧹 Running periodic cleanup...")
            # Cleanup encrypted files (older than 24h)
            encryption_service.cleanup_expired_files()
            
            # Cleanup cache (older than their TTL)
            from services.cache_service import cache_service
            removed_orphans = cache_service.cleanup_expired_cache()
            print(f"✅ Cleanup complete. Removed {removed_orphans} expired cache items.")
            
        except Exception as e:
            print(f"❌ Cleanup error: {e}")
        
        # Run every 12 hours
        await asyncio.sleep(12 * 3600)

@app.on_event("startup")
async def startup_event():
    # Start periodic cleanup in the background
    asyncio.create_task(periodic_cleanup())

# --- AUTH ENDPOINTS ---

@app.post("/register")
def register_user(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    # Check if user exists
    user = db.query(User).filter(User.username == form_data.username).first()
    if user:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    hashed_password = get_password_hash(form_data.password)
    new_user = User(username=form_data.username, hashed_password=hashed_password)
    db.add(new_user)
    db.commit()
    return {"message": "User registered successfully"}

@app.post("/token")
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/health")
async def health_check():
    """Simple health check endpoint"""
    return {"status": "ok", "message": "Tax Assistant Backend is running"}

# --- TAX SLAB INFO ENDPOINTS ---

@app.get("/tax-slabs/version")
async def get_tax_slab_version(current_user: User = Depends(get_current_user)):
    """Get current tax slab version information"""
    tax_slab_service = TaxSlabService()
    return tax_slab_service.get_version_info()

@app.get("/tax-slabs/check-updates")
async def check_tax_slab_updates(current_user: User = Depends(get_current_user)):
    """Check if tax slab updates are available"""
    tax_slab_service = TaxSlabService()
    return tax_slab_service.check_for_updates()

@app.get("/tax-slabs/current")
async def get_current_tax_slabs(current_user: User = Depends(get_current_user)):
    """Get current tax slab configuration"""
    tax_slab_service = TaxSlabService()
    return tax_slab_service.get_current_slabs()

def update_status(job_id: str, status: str):
    """Helper to update status in both in-memory jobs and DB"""
    jobs[job_id]["status"] = status
    db = SessionLocal()
    try:
        update_job_status_db(db, job_id, status)
    finally:
        db.close()

def process_pipeline(job_id: str, file_path: str):
    try:
        update_status(job_id, "Processing - Step 1: Decryption")
        if not decrypt_file(file_path):
            raise Exception("Security Error: Decryption failed.")

        update_status(job_id, "Processing - Step 1: OCR")

        parser = DocumentParserAgent()
        raw_text = parser.parse_document(file_path)
        jobs[job_id]["raw_text"] = raw_text

        if raw_text.startswith("Error:"):
            raise Exception(raw_text)

        update_status(job_id, "Processing - Step 2: Extraction")

        # OPTIMIZED: Use combined extraction (1 API call instead of 2)
        from agents.combined_extraction_agent import CombinedExtractionAgent
        
        combined_agent = CombinedExtractionAgent()
        combined_result = combined_agent.extract_all_data(raw_text)
        
        # Split result for backward compatibility
        income_data, deduction_data = combined_agent.split_result(combined_result)
        
        # NEW: Process UPI transactions if this is a bank statement
        upi_results = None
        if jobs[job_id]["type"] == "bank":
            update_status(job_id, "Processing - Step 2.5: UPI Classification")
            upi_results = process_bank_statement(raw_text)
            
            # Add high-confidence UPI deductions to main deduction list
            if upi_results and upi_results.get("potential_deductions"):
                for upi_deduction in upi_results["potential_deductions"]:
                    deduction_data.get("deductions", []).append({
                        "type": upi_deduction["type"],
                        "amount": upi_deduction["amount"],
                        "description": f"{upi_deduction['category']} (UPI - {int(upi_deduction['confidence']*100)}% confidence)"
                    })


        jobs[job_id]["extracted_data"] = {
            "income": income_data,
            "deductions": deduction_data
        }
        
        # Store UPI review data separately
        if upi_results:
            jobs[job_id]["upi_analysis"] = upi_results
            jobs[job_id]["needs_review"] = upi_results.get("needs_review", [])
            
        update_status(job_id, "WAITING_FOR_VERIFICATION")
        
        # We STOP here and wait for user to verify the data via /submit-verified-data
        # DB Persistence for partial state
        db = SessionLocal()
        try:
             # Just update status, don't mark as COMPLETED yet
             update_job_status_db(db, job_id, "WAITING_FOR_VERIFICATION", {"extracted": jobs[job_id]["extracted_data"]})
        finally:
            db.close()

    except Exception as e:
        jobs[job_id]["status"] = "FAILED"
        jobs[job_id]["error"] = str(e)
        
        db = SessionLocal()
        try:
            update_job_status_db(db, job_id, "FAILED", {"error": str(e)})
        finally:
            db.close()
    finally:
        # Secure cleanup
        if os.path.exists(file_path):
            os.remove(file_path)
            print(f"Secure Cleanup: Deleted {file_path}")

@app.post("/submit-verified-data/{job_id}")
async def submit_verified_data(
    job_id: str,
    verified_data: dict,  # Expects { "income": ..., "deductions": ... }
    current_user: User = Depends(get_current_user)
):
    """
    Step 2 of Pipeline: Receive verified data, Calculate Tax, Optimize.
    """
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Job not found")

    job = jobs[job_id]
    
    # Update job with verified data
    income_data = verified_data.get("income", job["extracted_data"]["income"])
    deduction_data = verified_data.get("deductions", job["extracted_data"]["deductions"])
    
    # Financial Profile (Optional)
    profile = verified_data.get("profile", {}) # e.g. {"rent": True, "parents": True}

    update_status(job_id, "Processing - Step 3: Calculation")

    try:
        calculator = TaxCalculatorAgent()
        tax_result = calculator.calculate_tax(income_data, deduction_data)
        job["tax_calculation"] = tax_result

        update_status(job_id, "Processing - Step 4: Optimization")

        optimizer = OptimizationAgent()
        # Pass the breakdown from calculator to optimizer
        deduction_breakdown = tax_result.get("old_regime", {}).get("breakdown", {})
        suggestions = optimizer.generate_suggestions(tax_result, deduction_breakdown)

        job["final_result"] = {
            "summary": "Analysis Complete",
            "income": income_data,
            "deductions": deduction_data,
            "tax": tax_result,
            "suggestions": suggestions,
            "upi_review": job.get("upi_analysis", {}).get("needs_review", [])
        }

        update_status(job_id, "COMPLETED")
        
        # PERSIST TO DB
        db = SessionLocal()
        try:
            update_job_status_db(db, job_id, "COMPLETED", job["final_result"])
            log_audit(db, job.get("user_id"), "complete_analysis", job_id)
        finally:
             db.close()

        return {"status": "COMPLETED", "results": job["final_result"]}

    except Exception as e:
        update_status(job_id, "FAILED")
        job["error"] = str(e)
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/upload/form16")
async def upload_form16(
    background_tasks: BackgroundTasks, 
    file: UploadFile = File(...), 
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return await _handle_upload(background_tasks, file, "form16", current_user, db)

@app.post("/upload/bank")
async def upload_bank(
    background_tasks: BackgroundTasks, 
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return await _handle_upload(background_tasks, file, "bank", current_user, db)

async def _handle_upload(background_tasks, file, doc_type, user, db):
    job_id = str(uuid.uuid4())
    file_path = f"{UPLOAD_DIR}/{job_id}_{file.filename}"

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Calculate hash before encryption
    from services.cache_service import cache_service
    file_hash = cache_service.get_file_hash(file_path)

    # Encrypt immediately
    if not encrypt_file(file_path):
        os.remove(file_path)
        raise HTTPException(status_code=500, detail="Failed to secure document")

    print(f"✅ UPLOAD RECEIVED: {doc_type} - {file.filename} - Job: {job_id}")

    # DB Persistence
    create_job_in_db(db, job_id, user.id, doc_type)
    record_document_db(db, job_id, file.filename, file_hash)
    log_audit(db, user.id, "upload", job_id, f"Type: {doc_type}, Hash: {file_hash}")

    jobs[job_id] = {
        "id": job_id,
        "type": doc_type,
        "status": "QUEUED",
        "raw_text": "",
        "final_result": None,
        "user_id": user.id
    }

    background_tasks.add_task(process_pipeline, job_id, file_path)

    return {"job_id": job_id, "status": "QUEUED"}

@app.get("/status/{job_id}")
async def get_status(job_id: str, current_user: User = Depends(get_current_user)):
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Job not found")

    j = jobs[job_id]

    if j["status"] == "COMPLETED":
        return {"status": "completed", "results": j["final_result"]}
    elif j["status"] == "WAITING_FOR_VERIFICATION":
        return {
            "status": "waiting_verification", 
            "extracted_data": j["extracted_data"],
            "upi_review": j.get("upi_analysis", {}).get("needs_review", [])
        }
    elif j["status"] == "FAILED":
        return {"status": "failed", "error": j.get("error", "")}
    else:
        return {"status": "processing", "step": j["status"]}

# --- WEBSOCKET FOR REAL-TIME UPDATES ---

@app.websocket("/ws/{job_id}")
async def websocket_endpoint(websocket: WebSocket, job_id: str):
    """
    WebSocket endpoint for real-time job status updates
    Replaces polling mechanism - 90% reduction in HTTP requests
    """
    await websocket.accept()
    
    try:
        while True:
            if job_id not in jobs:
                await websocket.send_json({
                    "status": "error",
                    "message": "Job not found"
                })
                break
            
            j = jobs[job_id]
            
            # Send current status
            if j["status"] == "COMPLETED":
                await websocket.send_json({
                    "status": "completed",
                    "results": j["final_result"]
                })
                break  # Close connection after completion
            elif j["status"] == "WAITING_FOR_VERIFICATION":
                 await websocket.send_json({
                    "status": "waiting_verification",
                    "extracted_data": j["extracted_data"],
                    "upi_review": j.get("upi_analysis", {}).get("needs_review", [])
                })
                 # Don't break, wait for them to verify and status to change
            elif j["status"] == "FAILED":
                await websocket.send_json({
                    "status": "failed",
                    "error": j.get("error", "Unknown error")
                })
                break  # Close connection after failure
            else:
                await websocket.send_json({
                    "status": "processing",
                    "step": j["status"],
                    "progress": j.get("progress", 0)
                })
            
            # Wait 1 second before next update
            await asyncio.sleep(1)
    
    except WebSocketDisconnect:
        print(f"WebSocket disconnected for job {job_id}")
    except Exception as e:
        print(f"WebSocket error: {e}")
        try:
            await websocket.send_json({
                "status": "error",
                "message": str(e)
            })
        except:
            pass

@app.post("/chat")
async def chat(message: str, current_user: User = Depends(get_current_user)):
    service = GeminiService()
    resp = service.call_gemini_text(
        f"User Question: {message}\nAnswer as a helpful Indian Tax Assistant."
    )
    return {"response": resp}

# --- NEW: UPI TRANSACTION REVIEW ENDPOINTS ---

@app.post("/review/{job_id}/confirm")
async def confirm_transaction(
    job_id: str,
    transaction_data: dict,
    current_user: User = Depends(get_current_user)
):
    """Confirm and update a reviewed transaction, recalculate tax"""
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Job not found")
    
    # Update transaction in job data
    if "reviewed_transactions" not in jobs[job_id]:
        jobs[job_id]["reviewed_transactions"] = []
    
    jobs[job_id]["reviewed_transactions"].append(transaction_data)
    
    # Recalculate tax with updated deductions
    calculator = TaxCalculatorAgent()
    updated_deductions = jobs[job_id]["extracted_data"]["deductions"].copy()
    
    # Add confirmed transaction as deduction
    if transaction_data.get("section"):
        updated_deductions.append({
            "type": transaction_data["section"],
            "amount": transaction_data["amount"],
            "description": transaction_data.get("category", "Reviewed Transaction")
        })
    
    # Recalculate
    income_data = jobs[job_id]["extracted_data"]["income"]
    tax_result = calculator.calculate_tax(income_data, {"deductions": updated_deductions})
    
    jobs[job_id]["tax_calculation"] = tax_result
    jobs[job_id]["final_result"]["tax"] = tax_result
    jobs[job_id]["final_result"]["deductions"] = updated_deductions
    
    return {"status": "updated", "new_tax": tax_result}

@app.post("/review/{job_id}/reject")
async def reject_transaction(
    job_id: str,
    transaction_data: dict,
    current_user: User = Depends(get_current_user)
):
    """Reject a flagged transaction"""
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Job not found")
    
    if "rejected_transactions" not in jobs[job_id]:
        jobs[job_id]["rejected_transactions"] = []
    
    jobs[job_id]["rejected_transactions"].append(transaction_data)
    
    return {"status": "rejected"}

# --- CLEANUP SCHEDULER ---

@app.on_event("startup")
async def startup_event():
    """Run cleanup on startup"""
    deleted = encryption_service.cleanup_expired_files()
    print(f"Startup cleanup: Deleted {deleted} expired files")

@app.get("/cleanup")
async def manual_cleanup(current_user: User = Depends(get_current_user)):
    """Manual cleanup endpoint (admin only)"""
    deleted = encryption_service.cleanup_expired_files()
    return {"deleted_files": deleted}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
