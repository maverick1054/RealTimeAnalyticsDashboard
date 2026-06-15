from fastapi import FastAPI, HTTPException, Query, Depends, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import httpx
import os
import jwt
import datetime
from dotenv import load_dotenv
from typing import Optional

load_dotenv()

app = FastAPI(
    title="Real-Time Analytics Dashboard API Gateway",
    description="Single entry point for all analytics services",
    version="1.0.0"
)

# CORS — allow frontend origin
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

SPRING_URL = os.getenv("SPRING_BOOT_URL", "http://localhost:8082")
NODE_URL = os.getenv("NODE_URL", "http://localhost:5000")

# ─────────────────────────────────────────
# JWT CONFIG
# ─────────────────────────────────────────
JWT_SECRET = os.getenv("JWT_SECRET", "analytics_dashboard_secret_key_2026")
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

def create_jwt_token(user_data: dict) -> str:
    """Generate a JWT token for a user."""
    payload = {
        "userId": user_data.get("userId"),
        "email": user_data.get("email"),
        "name": user_data.get("name"),
        "role": user_data.get("role", "user"),
        "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=JWT_EXPIRATION_HOURS),
        "iat": datetime.datetime.utcnow(),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_jwt_token(token: str) -> dict:
    """Verify and decode a JWT token."""
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

def get_current_user(request: Request) -> dict:
    """Extract and verify the JWT from the Authorization header."""
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")
    token = auth_header.split(" ")[1]
    return verify_jwt_token(token)

# ─────────────────────────────────────────
# HEALTH CHECK
# ─────────────────────────────────────────
@app.get("/")
def root():
    return {
        "message": "API Gateway is running!",
        "services": {
            "spring_boot": SPRING_URL,
            "node_js": NODE_URL
        }
    }

@app.get("/health")
async def health_check():
    status = {}
    async with httpx.AsyncClient() as client:
        try:
            r = await client.get(f"{SPRING_URL}/api/users", timeout=3)
            status["spring_boot"] = "healthy" if r.status_code == 200 else "unhealthy"
        except:
            status["spring_boot"] = "unreachable"
        try:
            r = await client.get(f"{NODE_URL}/", timeout=3)
            status["node_js"] = "healthy" if r.status_code == 200 else "unhealthy"
        except:
            status["node_js"] = "unreachable"
    return status

# ─────────────────────────────────────────
# AUTH ROUTES (Public — No JWT required)
# ─────────────────────────────────────────
@app.post("/gateway/users/register")
async def register_user(user: dict):
    """Register a new user — returns JWT token."""
    async with httpx.AsyncClient() as client:
        r = await client.post(f"{SPRING_URL}/api/users", json=user)
        if r.status_code != 200:
            raise HTTPException(status_code=r.status_code, detail=r.text)
        user_data = r.json()
        token = create_jwt_token(user_data)
        return {
            "token": token,
            "user": {
                "userId": user_data.get("userId"),
                "name": user_data.get("name"),
                "email": user_data.get("email"),
                "role": user_data.get("role"),
            }
        }

@app.post("/gateway/users/login")
async def login(credentials: dict):
    """Login — returns JWT token."""
    async with httpx.AsyncClient() as client:
        r = await client.post(f"{SPRING_URL}/api/users/login", json=credentials)
        if r.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid email or password")
        user_data = r.json()
        token = create_jwt_token(user_data)
        return {
            "token": token,
            "user": {
                "userId": user_data.get("userId"),
                "name": user_data.get("name"),
                "email": user_data.get("email"),
                "role": user_data.get("role"),
            }
        }

# Also keep POST /gateway/users for backward compatibility
@app.post("/gateway/users")
async def create_user(user: dict):
    """Create user (same as register)."""
    async with httpx.AsyncClient() as client:
        r = await client.post(f"{SPRING_URL}/api/users", json=user)
        if r.status_code != 200:
            raise HTTPException(status_code=r.status_code, detail=r.text)
        user_data = r.json()
        token = create_jwt_token(user_data)
        return {
            "token": token,
            "user": {
                "userId": user_data.get("userId"),
                "name": user_data.get("name"),
                "email": user_data.get("email"),
                "role": user_data.get("role"),
            }
        }

# Verify token endpoint
@app.get("/gateway/auth/verify")
async def verify_token(current_user: dict = Depends(get_current_user)):
    """Verify if a JWT token is still valid."""
    return {"valid": True, "user": current_user}

# ─────────────────────────────────────────
# USER ROUTES → Spring Boot (Protected)
# ─────────────────────────────────────────
@app.get("/gateway/users")
async def get_users(current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        r = await client.get(f"{SPRING_URL}/api/users")
        return r.json()

@app.get("/gateway/users/{user_id}")
async def get_user(user_id: int, current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        r = await client.get(f"{SPRING_URL}/api/users/{user_id}")
        return r.json()

# ─────────────────────────────────────────
# METRICS ROUTES → Spring Boot (Protected)
# ─────────────────────────────────────────
@app.get("/gateway/metrics")
async def get_metrics(current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        r = await client.get(f"{SPRING_URL}/api/metrics")
        return r.json()

@app.get("/gateway/metrics/name/{metric_name}")
async def get_metrics_by_name(metric_name: str, current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        r = await client.get(f"{SPRING_URL}/api/metrics/name/{metric_name}")
        return r.json()

@app.get("/gateway/metrics/host/{host}")
async def get_metrics_by_host(host: str, current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        r = await client.get(f"{SPRING_URL}/api/metrics/host/{host}")
        return r.json()

@app.post("/gateway/metrics")
async def add_metric(metric: dict, current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        r = await client.post(f"{SPRING_URL}/api/metrics", json=metric)
        return r.json()

# ─────────────────────────────────────────
# ALERTS ROUTES → Spring Boot (Protected)
# ─────────────────────────────────────────
@app.get("/gateway/alerts")
async def get_alerts(current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        r = await client.get(f"{SPRING_URL}/api/alerts")
        return r.json()

@app.get("/gateway/alerts/active")
async def get_active_alerts(current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        r = await client.get(f"{SPRING_URL}/api/alerts/active")
        return r.json()

@app.post("/gateway/alerts")
async def create_alert(alert: dict, current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        r = await client.post(f"{SPRING_URL}/api/alerts", json=alert)
        return r.json()

# ─────────────────────────────────────────
# EVENT LOGS ROUTES → Node.js (Protected)
# ─────────────────────────────────────────
@app.get("/gateway/event-logs")
async def get_event_logs(current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        r = await client.get(f"{NODE_URL}/api/event-logs")
        return r.json()

@app.get("/gateway/event-logs/severity/{level}")
async def get_event_logs_by_severity(level: str, current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        r = await client.get(f"{NODE_URL}/api/event-logs/severity/{level}")
        return r.json()

@app.post("/gateway/event-logs")
async def create_event_log(log: dict, current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        r = await client.post(f"{NODE_URL}/api/event-logs", json=log)
        return r.json()

# ─────────────────────────────────────────
# SYSTEM LOGS ROUTES → Node.js (Protected)
# ─────────────────────────────────────────
@app.get("/gateway/system-logs")
async def get_system_logs(current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        r = await client.get(f"{NODE_URL}/api/system-logs")
        return r.json()

@app.get("/gateway/system-logs/level/{level}")
async def get_system_logs_by_level(level: str, current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        r = await client.get(f"{NODE_URL}/api/system-logs/level/{level}")
        return r.json()

# ─────────────────────────────────────────
# SEMANTIC SEARCH → Node.js (Protected)
# ─────────────────────────────────────────
@app.post("/gateway/search/semantic")
async def semantic_search(body: dict, current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        r = await client.post(f"{NODE_URL}/api/search/semantic", json=body)
        return r.json()

# ─────────────────────────────────────────
# PLANS ROUTES → Spring Boot (Protected)
# ─────────────────────────────────────────
@app.get("/gateway/plans")
async def get_active_plans(current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        r = await client.get(f"{SPRING_URL}/api/plans")
        return r.json()

@app.get("/gateway/plans/all")
async def get_all_plans(current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        r = await client.get(f"{SPRING_URL}/api/plans/all")
        return r.json()

@app.get("/gateway/plans/{plan_id}")
async def get_plan(plan_id: int, current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        r = await client.get(f"{SPRING_URL}/api/plans/{plan_id}")
        return r.json()

@app.post("/gateway/plans")
async def create_plan(plan: dict, current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        r = await client.post(f"{SPRING_URL}/api/plans", json=plan)
        return r.json()

@app.put("/gateway/plans/{plan_id}")
async def update_plan(plan_id: int, plan: dict, current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        r = await client.put(f"{SPRING_URL}/api/plans/{plan_id}", json=plan)
        return r.json()

@app.patch("/gateway/plans/{plan_id}/toggle")
async def toggle_plan(plan_id: int, current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        r = await client.patch(f"{SPRING_URL}/api/plans/{plan_id}/toggle")
        return r.json()

@app.delete("/gateway/plans/{plan_id}")
async def delete_plan(plan_id: int, current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        r = await client.delete(f"{SPRING_URL}/api/plans/{plan_id}")
        if r.status_code == 204:
            return {"message": "Plan deleted"}
        return r.json()

# ─────────────────────────────────────────
# AGGREGATED DASHBOARD → Both (Protected)
# ─────────────────────────────────────────
@app.get("/gateway/dashboard")
async def get_dashboard(current_user: dict = Depends(get_current_user)):
    async with httpx.AsyncClient() as client:
        metrics_r = await client.get(f"{SPRING_URL}/api/metrics")
        alerts_r = await client.get(f"{SPRING_URL}/api/alerts/active")
        event_logs_r = await client.get(f"{NODE_URL}/api/event-logs")
        system_logs_r = await client.get(f"{NODE_URL}/api/system-logs")

        return {
            "metrics": metrics_r.json(),
            "active_alerts": alerts_r.json(),
            "recent_event_logs": event_logs_r.json()[:5],
            "recent_system_logs": system_logs_r.json()[:5]
        }