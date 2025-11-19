from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from firebase_admin import credentials, firestore, initialize_app
from pydantic import BaseModel
from typing import Optional
import uuid
from datetime import datetime, timedelta
import pandas as pd
from fastapi.responses import FileResponse
# 1. Initialize Firebase
# Ensure 'serviceAccountKey.json' is in the backend folder
try:
    cred = credentials.Certificate("serviceAccountKey.json")
    initialize_app(cred)
except ValueError:
    # Prevents error if app is already initialized during reloads
    pass

db = firestore.client()

app = FastAPI()

# 2. Allow Frontend Connection (CORS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- DATA MODELS ---

class Client(BaseModel):
    reg_no: str
    name: str
    address: str
    blood_group: str
    height: float
    weight: float
    age: int
    sex: str
    biometric_id: Optional[str] = None
    mobile_number: str
    category: str
    email: Optional[str] = None
    trainer_name: Optional[str] = None
    joined_date: str
    status: str = "Active"

class RenewalRequest(BaseModel):
    reg_no: str
    name: str
    plan_type: str  # e.g., "1 Month", "6 Month"
    amount: float
    payment_ref: str # e.g., UPI Transaction ID
    request_date: str

class DateUpdate(BaseModel):
    reg_no: str
    new_start_date: str # YYYY-MM-DD
    new_expiry_date: str # YYYY-MM-DD

class HoldRequest(BaseModel):
    reg_no: str
    action: str # "HOLD" or "RESUME"

# 10. Data Model for Expenses
class Expense(BaseModel):
    description: str
    category: str # e.g., "Rent", "Electricity", "Equipment"
    amount: float
    date: str     # YYYY-MM-DD

class Transaction(BaseModel):
    reg_no: str
    client_name: str
    mobile_number: str
    description: str
    bill_date: str    # Expected Format: YYYY-MM-DD
    net_amount: float
    paid_amount: float
    balance_amount: float
    duration_months: int

# --- API ENDPOINTS ---

@app.get("/")
def root():
    return {"message": "K1 Arena Backend is Running"}

# 1. Create Client
@app.post("/create-client")
def create_client(client: Client):
    try:
        client_ref = db.collection("clients").document(client.reg_no)
        if client_ref.get().exists:
            raise HTTPException(status_code=400, detail="Client with this Reg No already exists.")
        
        client_ref.set(client.dict())
        return {"message": "Client Registered Successfully", "reg_no": client.reg_no}
    except Exception as e:
        print(f"ERROR in create-client: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# 2. Get All Clients
@app.get("/clients")
def get_all_clients():
    try:
        docs = db.collection("clients").stream()
        clients_list = []
        for doc in docs:
            data = doc.to_dict()
            data['reg_no'] = doc.id
            clients_list.append(data)
        return clients_list
    except Exception as e:
        print(f"ERROR in get-clients: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# 3. Get Single Client
@app.get("/client/{reg_no}")
def get_client(reg_no: str):
    try:
        doc = db.collection("clients").document(reg_no).get()
        if doc.exists:
            return doc.to_dict()
        else:
            raise HTTPException(status_code=404, detail="Client not found")
    except Exception as e:
        print(f"ERROR in get-client: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# 4. Create Transaction (Payment)
@app.post("/create-transaction")
def create_transaction(txn: Transaction):
    try:
        # A. Generate Invoice ID
        invoice_no = "INV-" + str(uuid.uuid4())[:8].upper()
        
        # B. Prepare Data
        txn_data = txn.dict()
        txn_data['invoice_no'] = invoice_no
        txn_data['timestamp'] = firestore.SERVER_TIMESTAMP # Server time for sorting
        
        # C. Save to Transactions Collection
        db.collection("transactions").document(invoice_no).set(txn_data)
        
        # D. Update Client Expiry
        # We use set with merge=True to avoid errors if fields are missing
        client_ref = db.collection("clients").document(txn.reg_no)
        
        # Parse Date
        try:
            bill_date_obj = datetime.strptime(txn.bill_date, "%Y-%m-%d")
        except ValueError:
            # If date format is wrong, try ISO format fallback or just use today
            bill_date_obj = datetime.now()

        days_to_add = txn.duration_months * 30
        new_expiry_date = bill_date_obj + timedelta(days=days_to_add)
        new_expiry_str = new_expiry_date.strftime("%Y-%m-%d")
        
        client_ref.set({
            "status": "Active",
            "status_expiry_date": new_expiry_str,
            "last_payment_date": txn.bill_date
        }, merge=True) 

        return {"message": "Payment Successful", "invoice_no": invoice_no, "new_expiry": new_expiry_str}

    except Exception as e:
        # This will print the exact error to your terminal
        print(f"ERROR in create-transaction: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# 8. API Endpoint: Daybook (Get transactions by date)
@app.get("/daybook")
def get_daybook(date: Optional[str] = None):
    try:
        # If no date provided, use Today
        if not date:
            date = datetime.now().strftime("%Y-%m-%d")
            
        # Query Firestore: collection 'transactions' where 'bill_date' == date
        docs = db.collection("transactions").where("bill_date", "==", date).stream()
        
        transactions = []
        total_collection = 0
        
        for doc in docs:
            data = doc.to_dict()
            transactions.append(data)
            total_collection += data.get("paid_amount", 0)
            
        return {"date": date, "total": total_collection, "transactions": transactions}

    except Exception as e:
        print(f"ERROR in daybook: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# 9. API Endpoint: Receivables (SAFER VERSION)
@app.get("/receivables")
def get_receivables():
    try:
        # 1. Get ALL transactions first
        docs = db.collection("transactions").stream()
        
        pending_list = []
        total_pending = 0
        
        for doc in docs:
            data = doc.to_dict()
            
            # 2. Check Balance safely in Python
            # We use float() to ensure it handles numbers correctly
            balance = float(data.get("balance_amount", 0))
            
            if balance > 0:
                pending_list.append(data)
                total_pending += balance
            
        return {"total_pending": total_pending, "list": pending_list}

    except Exception as e:
        print(f"ERROR in receivables: {e}")
        raise HTTPException(status_code=500, detail=str(e))
# 11. API Endpoint: Add Expense
@app.post("/create-expense")
def create_expense(exp: Expense):
    try:
        # Generate unique ID
        exp_id = str(uuid.uuid4())[:8]
        
        data = exp.dict()
        data['timestamp'] = firestore.SERVER_TIMESTAMP
        
        db.collection("expenses").document(exp_id).set(data)
        
        return {"message": "Expense Added", "id": exp_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
# 12. API Endpoint: Get Expenses (Filtered by Date Range is ideal, but we'll get all for now)
@app.get("/expenses")
def get_expenses():
    try:
        # Get all expenses sorted by date (descending)
        docs = db.collection("expenses").order_by("date", direction=firestore.Query.DESCENDING).stream()
        
        expenses = []
        for doc in docs:
            data = doc.to_dict()
            data['id'] = doc.id
            expenses.append(data)
            
        return expenses
    except Exception as e:
        print(f"ERROR in get-expenses: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# 13. API Endpoint: Export Statement to Excel
@app.post("/export-statement")
def export_statement(date_range: dict):
    # Expects JSON: { "start_date": "2024-01-01", "end_date": "2024-01-31" }
    try:
        start = date_range['start_date']
        end = date_range['end_date']
        
        # Query transactions between dates
        docs = db.collection("transactions")\
            .where("bill_date", ">=", start)\
            .where("bill_date", "<=", end)\
            .stream()
            
        data = []
        for i, doc in enumerate(docs):
            d = doc.to_dict()
            # Format row for Excel
            data.append({
                "Sn Number": i + 1,
                "Invoice Number": d.get('invoice_no'),
                "Reg Number": d.get('reg_no'),
                "Name": d.get('client_name'),
                "Mobile": d.get('mobile_number'),
                "Description": d.get('description'),
                "Bill Date": d.get('bill_date'),
                "Net Amount": d.get('net_amount'),
                "Paid Amount": d.get('paid_amount'),
                "Balance": d.get('balance_amount')
            })
            
        if not data:
            raise HTTPException(status_code=404, detail="No transactions found in this range")

        # Create Excel File using Pandas
        df = pd.DataFrame(data)
        filename = "Statement.xlsx"
        df.to_excel(filename, index=False)
        
        # Return the file
        return FileResponse(filename, filename="Gym_Statement.xlsx", media_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')

    except Exception as e:
        print(f"ERROR in export: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# 14. API Endpoint: Get Expired Members
@app.get("/expired-members")
def get_expired_members():
    try:
        # Get all clients
        docs = db.collection("clients").stream()
        
        expired_list = []
        today = datetime.now().strftime("%Y-%m-%d")
        
        for doc in docs:
            data = doc.to_dict()
            expiry = data.get("status_expiry_date", "")
            
            # Compare dates (String comparison works for YYYY-MM-DD)
            # If expiry is valid AND expiry < today
            if expiry and expiry < today:
                data['reg_no'] = doc.id # Ensure ID is included
                expired_list.append(data)
                
        return expired_list

    except Exception as e:
        print(f"ERROR in expired: {e}")
        raise HTTPException(status_code=500, detail=str(e))
# 15. Data Model for Attendance
class AttendanceRequest(BaseModel):
    biometric_id: str

# 16. API Endpoint: Mark Attendance (Smart Entry/Exit)
@app.post("/mark-attendance")
def mark_attendance(req: AttendanceRequest):
    try:
        # 1. Find User by Biometric ID
        docs = db.collection("clients").where("biometric_id", "==", req.biometric_id).stream()
        
        client_data = None
        client_id = None
        
        for doc in docs:
            client_data = doc.to_dict()
            client_id = doc.id
            break
            
        if not client_data:
            raise HTTPException(status_code=404, detail="Unknown Fingerprint / ID not found")

        # 2. Check Expiry
        today = datetime.now().strftime("%Y-%m-%d")
        expiry = client_data.get("status_expiry_date", "")
        if expiry and expiry < today:
             raise HTTPException(status_code=403, detail=f"Membership Expired on {expiry}")

        # 3. Check for OPEN Session (Entry without Exit)
        # Query: Find logs for this user, for today
        attendance_ref = db.collection("attendance")
        query = attendance_ref.where("reg_no", "==", client_id).where("date", "==", today).stream()
        
        open_session_doc = None
        
        for doc in query:
            data = doc.to_dict()
            if data.get("exit_time") is None: # Found a session that is still open
                open_session_doc = doc
                break
        
        current_time = datetime.now().isoformat()

        if open_session_doc:
            # --- SCENARIO: EXIT (Check-out) ---
            # Update the existing document with exit time
            db.collection("attendance").document(open_session_doc.id).update({
                "exit_time": current_time,
                "status": "Completed"
            })
            return {"message": f"Goodbye, {client_data['name']}!", "status": "Exit"}
            
        else:
            # --- SCENARIO: ENTRY (Check-in) ---
            log_id = str(uuid.uuid4())[:8]
            attendance_log = {
                "reg_no": client_id,
                "name": client_data['name'],
                "date": today,
                "entry_time": current_time,
                "exit_time": None, # Empty initially
                "status": "Active"
            }
            db.collection("attendance").document(log_id).set(attendance_log)
            return {"message": f"Welcome, {client_data['name']}!", "status": "Entry"}

    except HTTPException as he:
        raise he
    except Exception as e:
        print(f"ERROR in attendance: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# 17. API Endpoint: Get Today's Attendance
@app.get("/attendance-today")
def get_attendance_today():
    try:
        today = datetime.now().strftime("%Y-%m-%d")
        docs = db.collection("attendance").where("date", "==", today).stream()
        
        logs = []
        for doc in docs:
            data = doc.to_dict()
            logs.append(data)
            
        return logs
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
# 18. API Endpoint: Get Client by Email (For Customer Dashboard)
@app.get("/client-by-email")
def get_client_by_email(email: str):
    try:
        docs = db.collection("clients").where("email", "==", email).stream()
        for doc in docs:
            data = doc.to_dict()
            data['reg_no'] = doc.id
            return data
        raise HTTPException(status_code=404, detail="Profile not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 19. API Endpoint: Get Specific User Attendance
@app.get("/my-attendance/{reg_no}")
def get_my_attendance(reg_no: str):
    try:
        docs = db.collection("attendance").where("reg_no", "==", reg_no).order_by("timestamp", direction=firestore.Query.DESCENDING).limit(10).stream()
        logs = [doc.to_dict() for doc in docs]
        return logs
    except Exception as e:
        # If index is missing, return empty list
        return []
# 20. API Endpoint: Get Total Pending Balance for a Client
@app.get("/client-pending/{reg_no}")
def get_client_pending(reg_no: str):
    try:
        # Get all transactions for this user
        docs = db.collection("transactions").where("reg_no", "==", reg_no).stream()
        
        total_pending = 0
        for doc in docs:
            data = doc.to_dict()
            # Add up any positive balance
            total_pending += float(data.get("balance_amount", 0))
            
        return {"pending_amount": total_pending}
    except Exception as e:
        print(f"Error calculating pending: {e}")
        return {"pending_amount": 0}

# --- NEW FEATURES ---

# A. Customer requests renewal
@app.post("/request-renewal")
def request_renewal(req: RenewalRequest):
    try:
        req_id = str(uuid.uuid4())[:8]
        data = req.dict()
        data['status'] = "Pending"
        db.collection("renewal_requests").document(req_id).set(data)
        return {"message": "Request Sent to Admin"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# B. Admin sees pending requests
@app.get("/admin/renewal-requests")
def get_renewal_requests():
    try:
        docs = db.collection("renewal_requests").where("status", "==", "Pending").stream()
        return [{"id": doc.id, **doc.to_dict()} for doc in docs]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# C. Admin Approves Renewal (Converts to Transaction)
@app.post("/admin/approve-renewal/{req_id}")
def approve_renewal(req_id: str):
    try:
        # 1. Get Request Data
        req_ref = db.collection("renewal_requests").document(req_id)
        req_doc = req_ref.get()
        if not req_doc.exists:
            raise HTTPException(status_code=404, detail="Request not found")
        
        req_data = req_doc.to_dict()
        
        # 2. Create Transaction (Income)
        invoice_no = "INV-" + str(uuid.uuid4())[:8].upper()
        txn_data = {
            "invoice_no": invoice_no,
            "reg_no": req_data['reg_no'],
            "client_name": req_data['name'],
            "mobile_number": "From App", 
            "description": f"Online Renewal - {req_data['plan_type']}",
            "bill_date": datetime.now().strftime("%Y-%m-%d"),
            "net_amount": req_data['amount'],
            "paid_amount": req_data['amount'],
            "balance_amount": 0,
            "timestamp": firestore.SERVER_TIMESTAMP
        }
        db.collection("transactions").document(invoice_no).set(txn_data)

        # 3. Extend Validity (Simple logic: Add 30 days per month)
        client_ref = db.collection("clients").document(req_data['reg_no'])
        client_doc = client_ref.get()
        current_expiry = client_doc.to_dict().get('status_expiry_date')
        
        # Parse dates
        today = datetime.now()
        if current_expiry and current_expiry > today.strftime("%Y-%m-%d"):
            base_date = datetime.strptime(current_expiry, "%Y-%m-%d")
        else:
            base_date = today

        # Determine months (Simple parsing)
        months = 1
        if "6" in req_data['plan_type']: months = 6
        elif "Year" in req_data['plan_type']: months = 12
        
        new_expiry = base_date + timedelta(days=months*30)
        
        client_ref.update({
            "status": "Active",
            "status_expiry_date": new_expiry.strftime("%Y-%m-%d"),
            "last_payment_date": today.strftime("%Y-%m-%d")
        })

        # 4. Delete Request
        req_ref.delete()

        return {"message": "Approved & Updated"}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# D. Admin Manages Dates (Edit Start/End)
@app.post("/admin/update-dates")
def update_client_dates(data: DateUpdate):
    try:
        db.collection("clients").document(data.reg_no).update({
            "joined_date": data.new_start_date,
            "status_expiry_date": data.new_expiry_date
        })
        return {"message": "Dates Updated"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# E. HOLD / PAUSE Membership
@app.post("/admin/toggle-hold")
def toggle_hold(data: HoldRequest):
    try:
        client_ref = db.collection("clients").document(data.reg_no)
        doc = client_ref.get()
        client_data = doc.to_dict()
        
        today = datetime.now()

        if data.action == "HOLD":
            # Save the date we paused it
            client_ref.update({
                "status": "On Hold",
                "hold_start_date": today.strftime("%Y-%m-%d")
            })
            return {"message": "Membership Paused"}
            
        elif data.action == "RESUME":
            # Calculate how many days they were on hold
            hold_start = client_data.get("hold_start_date")
            if not hold_start:
                return {"message": "Error: No hold start date found"}
            
            d1 = datetime.strptime(hold_start, "%Y-%m-%d")
            diff = today - d1
            days_paused = diff.days
            
            # Extend the expiry by that many days
            current_expiry = client_data.get("status_expiry_date")
            exp_date = datetime.strptime(current_expiry, "%Y-%m-%d")
            new_expiry = exp_date + timedelta(days=days_paused)
            
            client_ref.update({
                "status": "Active",
                "status_expiry_date": new_expiry.strftime("%Y-%m-%d"),
                "hold_start_date": firestore.DELETE_FIELD # Remove the field
            })
            
            return {"message": f"Resumed. Validity extended by {days_paused} days."}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))