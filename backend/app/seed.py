"""Database seeder — runs once on first startup to populate demo data."""

import uuid
from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.auth import hash_password
from app.models.activity_log import ActivityLog
from app.models.bike import Bike, INDIAN_BIKES
from app.models.customer import Customer
from app.models.deal import Deal
from app.models.note import Note
from app.models.stock import Stock
from app.models.task import Task
from app.models.team import Team, TeamMember
from app.models.user import User

DEMO_USERS = [
    {"username": "rajesh", "email": "rajesh@drivex.local", "role": "sales_executive", "phone": "+91-9876543210"},
    {"username": "priya", "email": "priya@drivex.local", "role": "sales_executive", "phone": "+91-9876543211"},
    {"username": "amit", "email": "amit@drivex.local", "role": "manager", "phone": "+91-9876543212"},
    {"username": "demo", "email": "demo@drivex.local", "role": "sales_executive", "phone": "+91-9876543213"},
]

DEMO_CUSTOMERS = [
    {"name": "Ravi Sharma", "email": "ravi.sharma@gmail.com", "phone": "+91-9988776655", "company": "Sharma Enterprises", "status": "active", "interested_model": "Hero Splendor Plus", "quoted_price": 75000, "asking_price": 72000, "address": "12 MG Road, Indiranagar, Bangalore"},
    {"name": "Priya Patel", "email": "priya.patel@yahoo.com", "phone": "+91-8877665544", "company": "Patel Motors", "status": "lead", "interested_model": "Bajaj Pulsar NS200", "quoted_price": 145000, "asking_price": 140000, "address": "45 Brigade Road, Koramangala, Bangalore"},
    {"name": "Arun Kumar", "email": "arun.k@rediffmail.com", "phone": "+91-7766554433", "company": "Kumar Transport", "status": "lead", "interested_model": "Royal Enfield Classic 350", "quoted_price": 185000, "asking_price": 180000, "address": "88 Church Street, MG Road, Bangalore"},
    {"name": "Sneha Reddy", "email": "sneha.r@gmail.com", "phone": "+91-6655443322", "company": "Reddy Constructions", "status": "active", "interested_model": "Honda Activa 125", "quoted_price": 82000, "asking_price": 80000, "address": "33 Double Road, Shivajinagar, Bangalore"},
    {"name": "Vikram Singh", "email": "vikram.singh@outlook.com", "phone": "+91-5544332211", "company": "Singh Auto", "status": "inactive", "interested_model": "TVS Apache RTR 160", "quoted_price": 115000, "asking_price": 110000, "address": "7th Cross, JP Nagar, Bangalore"},
    {"name": "Anita Desai", "email": "anita.d@gmail.com", "phone": "+91-4433221100", "company": "Desai Fabrics", "status": "churned", "interested_model": "Yamaha MT-15", "quoted_price": 155000, "asking_price": 150000, "address": "56 80 Feet Road, Banashankari, Bangalore"},
    {"name": "Mohan Joshi", "email": "mohan.joshi@gmail.com", "phone": "+91-3322110099", "company": "Joshi & Sons", "status": "lead", "interested_model": "Custom Request: Suzuki Access 125", "quoted_price": 75000, "asking_price": 70000, "address": "22 Lake View Road, Whitefield, Bangalore"},
    {"name": "Kavita Nair", "email": "kavita.nair@gmail.com", "phone": "+91-2211009988", "company": "Nair Tech Solutions", "status": "active", "interested_model": "KTM Duke 200", "quoted_price": 185000, "asking_price": 175000, "address": "91 Outer Ring Road, Marathahalli, Bangalore"},
]

DEMO_DEALS = [
    {"title": "Splendor Plus deal", "value": 72000, "stage": "negotiation", "probability": 80},
    {"title": "Pulsar NS200 follow-up", "value": 140000, "stage": "qualification", "probability": 40},
    {"title": "Classic 350 proposal", "value": 180000, "stage": "proposal", "probability": 60},
    {"title": "Activa 125 sale", "value": 80000, "stage": "closed_won", "probability": 100},
    {"title": "Apache RTR 160 lost", "value": 110000, "stage": "closed_lost", "probability": 0},
    {"title": "KTM Duke 200 negotiation", "value": 178000, "stage": "negotiation", "probability": 75},
]

DEMO_TASKS = [
    {"title": "Follow up with Ravi Sharma on Splendor test ride", "priority": "high", "status": "pending"},
    {"title": "Send Classic 350 brochure to Arun Kumar", "priority": "medium", "status": "pending"},
    {"title": "Call Mohan Joshi about Suzuki Access availability", "priority": "high", "status": "in_progress"},
    {"title": "Prepare Activa 125 delivery documents", "priority": "medium", "status": "completed"},
    {"title": "Update inventory for incoming Pulsar batch", "priority": "low", "status": "pending"},
]

DEMO_STOCK = [
    {"brand": "Hero", "model": "Splendor Plus", "price": 75000, "min_price": 70000, "max_price": 78000, "condition": "new", "owner_number": "1st", "km_driven": 0, "color": "Black", "status": "available"},
    {"brand": "Hero", "model": "Splendor Plus", "price": 65000, "min_price": 60000, "max_price": 68000, "condition": "used", "owner_number": "2nd", "km_driven": 8500, "color": "Red", "status": "available"},
    {"brand": "Bajaj", "model": "Pulsar NS200", "price": 145000, "min_price": 135000, "max_price": 150000, "condition": "new", "owner_number": "1st", "km_driven": 0, "color": "Blue", "status": "available"},
    {"brand": "Royal Enfield", "model": "Classic 350", "price": 190000, "min_price": 175000, "max_price": 195000, "condition": "new", "owner_number": "1st", "km_driven": 0, "color": "Military Green", "status": "reserved"},
    {"brand": "Honda", "model": "Activa 125", "price": 85000, "min_price": 78000, "max_price": 87000, "condition": "new", "owner_number": "1st", "km_driven": 0, "color": "White", "status": "available"},
    {"brand": "TVS", "model": "Apache RTR 160", "price": 110000, "min_price": 100000, "max_price": 118000, "condition": "used", "owner_number": "3rd", "km_driven": 22000, "color": "Yellow", "status": "available"},
    {"brand": "Yamaha", "model": "MT-15", "price": 160000, "min_price": 150000, "max_price": 165000, "condition": "new", "owner_number": "1st", "km_driven": 0, "color": "Cyan", "status": "available"},
    {"brand": "KTM", "model": "Duke 200", "price": 190000, "min_price": 178000, "max_price": 195000, "condition": "new", "owner_number": "1st", "km_driven": 0, "color": "Orange", "status": "available"},
]


def seed_database(db: Session):
    """Seed the database with demo data. Idempotent — skips if users already exist."""
    if db.query(User).count() > 0:
        return

    now = datetime.utcnow()

    # ── Users ──
    created_users = []
    for u in DEMO_USERS:
        user = User(
            id=uuid.uuid4(),
            username=u["username"],
            email=u["email"],
            role=u["role"],
            phone=u.get("phone"),
            password_hash=hash_password("password"),
            is_active=True,
            created_at=now,
            updated_at=now,
        )
        db.add(user)
        created_users.append(user)
    db.flush()

    # ── Teams ──
    team = Team(id=uuid.uuid4(), name="Bangalore Sales Team", description="Handles walk-in and online leads", created_at=now, updated_at=now)
    db.add(team)
    db.flush()

    for u in created_users[:3]:
        db.add(TeamMember(id=uuid.uuid4(), team_id=team.id, user_id=u.id, role="manager" if u.role == "manager" else "member", created_at=now))
    db.flush()

    # ── Customers ──
    created_customers = []
    for i, c in enumerate(DEMO_CUSTOMERS):
        assignee = created_users[i % len(created_users)]
        days_ago = (len(DEMO_CUSTOMERS) - i) * 2
        created_at = now - timedelta(days=days_ago)
        customer = Customer(
            id=uuid.uuid4(),
            name=c["name"], email=c["email"], phone=c.get("phone"),
            company=c.get("company"), status=c["status"],
            assigned_to=assignee.id,
            fields={
                "address": c.get("address", ""),
                "interested_model": c["interested_model"],
                "quoted_price": c.get("quoted_price"),
                "customer_asking_price": c.get("asking_price"),
                "is_custom_request": c.get("interested_model", "").startswith("Custom Request"),
            },
            is_lead=True,
            created_at=created_at,
            updated_at=created_at,
        )
        db.add(customer)
        created_customers.append(customer)
    db.flush()

    # ── Deals ──
    for i, d in enumerate(DEMO_DEALS):
        customer = created_customers[i % len(created_customers)]
        days_ago = (len(DEMO_DEALS) - i) * 3
        db.add(Deal(
            id=uuid.uuid4(), customer_id=customer.id,
            title=d["title"], value=d["value"], stage=d["stage"],
            probability=d["probability"],
            expected_close_date=(now + timedelta(days=14)).date(),
            created_at=now - timedelta(days=days_ago),
            updated_at=now - timedelta(days=days_ago),
        ))
    db.flush()

    # ── Notes ──
    for i, c in enumerate(created_customers[:5]):
        user = created_users[i % len(created_users)]
        days_ago = i * 2
        db.add(Note(
            id=uuid.uuid4(), customer_id=c.id, user_id=user.id,
            content=f"Initial meeting with {c.name}. Discussed interest in {c.fields.get('interested_model', 'bike')}. Customer seems positive.",
            type="meeting", created_at=now - timedelta(days=days_ago, hours=2),
        ))
        db.add(Note(
            id=uuid.uuid4(), customer_id=c.id, user_id=user.id,
            content=f"Follow-up call scheduled. Customer asking price is ₹{c.fields.get('customer_asking_price', 'N/A')}.",
            type="call", created_at=now - timedelta(days=days_ago, hours=1),
        ))
    db.flush()

    # ── Tasks ──
    for i, t in enumerate(DEMO_TASKS):
        customer = created_customers[i % len(created_customers)]
        db.add(Task(
            id=uuid.uuid4(), customer_id=customer.id,
            title=t["title"], priority=t["priority"], status=t["status"],
            due_date=(now + timedelta(days=3)).date(),
            created_at=now - timedelta(days=i), updated_at=now - timedelta(days=i),
        ))
    db.flush()

    # ── Stock ──
    bike_map = {}
    for b in INDIAN_BIKES:
        key = f"{b['brand']}|{b['model']}"
        if key not in bike_map:
            bike = db.query(Bike).filter(Bike.brand == b["brand"], Bike.model == b["model"]).first()
            if bike:
                bike_map[key] = bike

    for s in DEMO_STOCK:
        bike = bike_map.get(f"{s['brand']}|{s['model']}")
        if bike:
            db.add(Stock(
                id=uuid.uuid4(), bike_id=bike.id,
                price=s["price"], min_price=s["min_price"], max_price=s["max_price"],
                status=s["status"], condition=s["condition"],
                owner_number=s["owner_number"], km_driven=s["km_driven"],
                color=s["color"],
                created_at=now, updated_at=now,
            ))
    db.flush()

    # ── Activity Logs ──
    for i, c in enumerate(created_customers):
        user = created_users[i % len(created_users)]
        days_ago = (len(created_customers) - i) * 2
        db.add(ActivityLog(
            id=uuid.uuid4(), customer_id=c.id, user_id=user.id,
            action="customer_created",
            description=f"{user.username} created customer {c.name}",
            created_at=now - timedelta(days=days_ago, hours=5),
        ))
        db.add(ActivityLog(
            id=uuid.uuid4(), customer_id=c.id, user_id=user.id,
            action="note_created",
            description=f"{user.username} added a meeting note",
            created_at=now - timedelta(days=days_ago, hours=3),
        ))
        if i < 5:
            db.add(ActivityLog(
                id=uuid.uuid4(), customer_id=c.id, user_id=user.id,
                action="call_made",
                description=f"{user.username} made an outbound call",
                created_at=now - timedelta(days=days_ago, hours=1),
            ))
    db.flush()

    # ── Phone Calls (demo logs) ──
    from app.models.phone_call import PhoneCall
    for i, c in enumerate(created_customers[:5]):
        user = created_users[i % len(created_users)]
        days_ago = i * 3
        db.add(PhoneCall(
            id=uuid.uuid4(), customer_id=c.id, user_id=user.id,
            caller_number="+91-8044112233",
            receiver_number=c.phone or "+91-9999999999",
            direction="outbound", duration=120 + i * 30,
            status="completed", provider="mock",
            created_at=now - timedelta(days=days_ago),
        ))
    db.flush()

    db.commit()
