# Backend Server: Manas Student Mental Wellness Tracker App
import os
import io
import json
import zipfile
from starlette.applications import Starlette
from starlette.responses import JSONResponse, StreamingResponse
from starlette.routing import Route, Mount
from starlette.staticfiles import StaticFiles
from starlette.middleware import Middleware
from starlette.middleware.cors import CORSMiddleware
from backend.wellness_data import ACADEMIC_PROFILES, STRETCHES, MINDFULNESS_EXERCISES

# Assess Endpoint: Processes demographics, logs, and game scores to generate profile
async def assess_wellness(request):
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"error": "Invalid request payload"}, status_code=400)
        
    name = body.get("name", "Student")
    stream = body.get("stream", "Other")
    target = body.get("target", "General Exams")
    mood = body.get("mood", "Calm")
    sleep_hours = float(body.get("sleep_hours", 7.0))
    study_hours = float(body.get("study_hours", 6.0))
    sitting_duration = float(body.get("sitting_duration", 1.5))
    intensity = int(body.get("intensity", 5))
    
    # Cognitive Game Scores
    stroop_score = int(body.get("stroop_score", 5)) # max 5
    stroop_avg_time = float(body.get("stroop_avg_time", 1500)) # in ms
    digit_span_score = int(body.get("digit_span_score", 6)) # digit count
    reaction_time = float(body.get("reaction_time", 320)) # in ms
    
    # 1. Sleep Score (20% weight)
    if 7.0 <= sleep_hours <= 8.5:
        sleep_score = 100
    elif 5.0 <= sleep_hours < 7.0:
        sleep_score = int(60 + (sleep_hours - 5.0) * 20)
    elif 8.5 < sleep_hours <= 10.0:
        sleep_score = 80
    elif sleep_hours < 4.0:
        sleep_score = max(0, int(sleep_hours * 10))
    else: # 4.0 <= sleep_hours < 5.0
        sleep_score = 40 + int((sleep_hours - 4.0) * 20)
        
    # 2. Ergonomics & Desk Strain Score (30% weight)
    # Penalize sitting in one place for more than 1.5 hours
    sitting_penalty = 0
    if sitting_duration > 1.5:
        sitting_penalty = int((sitting_duration - 1.5) * 20)
            
    # Penalize excessive study hours (> 9h) or lack of activity
    study_penalty = 0
    if study_hours > 9.0:
        study_penalty = int((study_hours - 9.0) * 15)
    elif study_hours < 2.0:
        study_penalty = 20
        
    ergo_score = max(0, 100 - sitting_penalty - study_penalty)
    
    # 3. Focus & Selective Attention Score (25% weight)
    # Based on Stroop matches out of 5 and speed
    accuracy_contrib = (stroop_score / 5.0) * 75
    speed_contrib = (max(0, 4000.0 - stroop_avg_time) / 4000.0) * 25
    focus_score = int(accuracy_contrib + speed_contrib)
    focus_score = min(100, max(0, focus_score))
    
    # 4. Working Memory Score (15% weight)
    # Standard healthy recall is 5-8 digits. Scale up to 8
    memory_score = int((digit_span_score / 8.0) * 100)
    memory_score = min(100, max(0, memory_score))
    
    # 5. Cognitive Alertness Score (10% weight)
    # Excellent reaction speed is < 280ms
    if reaction_time <= 280.0:
        alertness_score = 100
    elif 280.0 < reaction_time <= 750.0:
        alertness_score = int(100 - (reaction_time - 280.0) * 0.2)
    else:
        alertness_score = max(0, int(100 - (reaction_time - 280.0) * 0.15))
    alertness_score = min(100, max(0, alertness_score))
    
    # Combined Wellness Score
    total_score = int(
        0.20 * sleep_score +
        0.30 * ergo_score +
        0.25 * focus_score +
        0.15 * memory_score +
        0.10 * alertness_score
    )
    
    # Retrieve Academic Profile
    profile = ACADEMIC_PROFILES.get(stream, ACADEMIC_PROFILES["Other"])
    
    # Compile Advice List
    advice = []
    if sleep_hours < 6.5:
        advice.append(f"Sleeping {sleep_hours} hours is below recommended levels. Lack of REM sleep directly limits long-term memory recall.")
    if sitting_duration > 2.0:
        advice.append(f"Staring at screen/books for {sitting_duration} hours without standing up causes hip flexor compression and mental lethargy.")
    if study_hours > 9.0:
        advice.append(f"Your study duration ({study_hours} hours) is extremely high. Diminishing cognitive returns set in after 8 hours. Add active recreation.")
    if focus_score < 70 or alertness_score < 70:
        advice.append("Cognitive speed or focus tests indicate high fatigue. Take a 20-minute power nap or try the Box Breathing exercise.")
    
    if not advice:
        advice.append("Your ergonomics, sleep schedules, and cognitive reaction indicators look well-balanced! Maintain this rhythm.")

    return JSONResponse({
        "name": name,
        "stream": stream,
        "target": target,
        "mood": mood,
        "inputs": {
            "sleep_hours": sleep_hours,
            "study_hours": study_hours,
            "sitting_duration": sitting_duration,
            "intensity": intensity
        },
        "scores": {
            "wellness_score": total_score,
            "sleep_score": sleep_score,
            "ergo_score": ergo_score,
            "focus_score": focus_score,
            "memory_score": memory_score,
            "alertness_score": alertness_score
        },
        "cognitive_metrics": {
            "stroop_correct": stroop_score,
            "stroop_avg_time_ms": stroop_avg_time,
            "digit_span_recalled": digit_span_score,
            "reaction_time_ms": reaction_time
        },
        "profile": profile,
        "advice": advice,
        "recommended_stretches": STRETCHES,
        "mindfulness": MINDFULNESS_EXERCISES
    })

# Export Wellness ZIP package
async def export_wellness_zip(request):
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"error": "Invalid request payload"}, status_code=400)
        
    name = body.get("name", "Student")
    stream = body.get("stream", "Other")
    target = body.get("target", "General Exams")
    mood = body.get("mood", "Calm")
    inputs = body.get("inputs", {})
    scores = body.get("scores", {})
    cognitive_metrics = body.get("cognitive_metrics", {})
    advice = body.get("advice", [])
    profile = body.get("profile", {})
    
    # 1. Format Wellness Report
    report_text = f"=== MANAS STUDENT WELLNESS REPORT ===\n"
    report_text += f"Prepared for: {name}\n"
    report_text += f"Academic Stream: {stream} ({profile.get('title', 'Student')})\n"
    report_text += f"Current Target: {target}\n"
    report_text += f"Mood Check-in: {mood}\n\n"
    
    report_text += f"--- WELLNESS METRIC PROFILE ---\n"
    report_text += f"OVERALL WELLNESS SCORE: {scores.get('wellness_score', 0)} / 100\n"
    report_text += f"  - Sleep score: {scores.get('sleep_score', 0)}\n"
    report_text += f"  - Study Ergonomics score: {scores.get('ergo_score', 0)}\n"
    report_text += f"  - Focus/Attention score: {scores.get('focus_score', 0)}\n"
    report_text += f"  - Working Memory score: {scores.get('memory_score', 0)}\n"
    report_text += f"  - Alertness score: {scores.get('alertness_score', 0)}\n\n"
    
    report_text += f"--- COGNITIVE METRICS LOG ---\n"
    report_text += f"  - Stroop Test Correct: {cognitive_metrics.get('stroop_correct', 0)} / 5 rounds\n"
    report_text += f"  - Stroop Avg Reaction Time: {cognitive_metrics.get('stroop_avg_time_ms', 0)} ms\n"
    report_text += f"  - Digit Recall Span: {cognitive_metrics.get('digit_span_recalled', 0)} digits\n"
    report_text += f"  - Visual Click Alertness Time: {cognitive_metrics.get('reaction_time_ms', 0)} ms\n\n"
    
    report_text += f"--- ACADEMIC WORKLOAD ANALYTICS ---\n"
    report_text += f"  - Daily Study Hours: {inputs.get('study_hours', 0)}h\n"
    report_text += f"  - Continuous Sitting: {inputs.get('sitting_duration', 0)}h\n"
    report_text += f"  - Study Intensity: {inputs.get('intensity', 0)} / 10\n"
    report_text += f"  - Night Sleep Duration: {inputs.get('sleep_hours', 0)}h\n\n"
    
    report_text += f"--- TAILORED RECOVERY STRATEGY ---\n"
    for item in advice:
        report_text += f"  * {item}\n"
    report_text += "\n"
    
    # 2. Format Study Break Schedule
    schedule_text = f"=== TAILORED COGNITIVE STUDY-BREAK SCHEDULE ===\n"
    schedule_text += f"Target Profile: {profile.get('title', 'Student')}\n"
    schedule_text += f"Academic Context: {profile.get('description', '')}\n\n"
    
    schedule_text += f"RECOMMENDED BREAK STRUCTURE:\n"
    schedule_text += f"  {profile.get('break_hack', '')}\n\n"
    
    schedule_text += f"DAILY WORKFLOW BLUEPRINT:\n"
    schedule_text += f"  [07:00 - 08:30] Session 1: High logic/difficult study topics.\n"
    schedule_text += f"  [08:30 - 08:45] BREAK: Perform Seated Spinal Twist & Neck rolls.\n"
    schedule_text += f"  [08:45 - 10:30] Session 2: Reading or standard practice writing.\n"
    schedule_text += f"  [10:30 - 10:50] RECESS: Walk outside or stand without screens.\n"
    schedule_text += f"  [10:50 - 13:00] Session 3: Problem solving or repetitive work.\n"
    schedule_text += f"  [13:00 - 14:00] LUNCH BREAK: Active stretching, no reading.\n"
    schedule_text += f"  [14:00 - 16:30] Session 4: Light revision or video lectures.\n"
    schedule_text += f"  [16:30 - 17:00] DECOMPRESSION: Sensory grounding exercise (5-4-3-2-1).\n"
    schedule_text += f"  [17:00 - 19:30] Session 5: Practice mocks or exam assignments.\n"
    schedule_text += f"  [19:30 onwards] WIND DOWN: Calm dinner, screen dimming, and sleep preparation.\n"
    
    # 3. Format Exercises & Mindfulness Stretches
    hacks_text = f"=== POSTURE CORRECTION & ERGONOMICS REFERENCE ===\n\n"
    hacks_text += f"POSTURE HACK FOR STREAM:\n"
    hacks_text += f"  {profile.get('ergo_tip', '')}\n\n"
    
    hacks_text += f"--- RECOMMENDED OFFICE/DESK STRETCHES ---\n"
    for i, st in enumerate(STRETCHES, 1):
        hacks_text += f"{i}. {st['name']} ({st['duration']})\n"
        hacks_text += f"   - Focus: {st['target']}\n"
        hacks_text += f"   - Steps: {st['steps']}\n\n"
        
    hacks_text += f"--- QUICK STRESS RELIEF BREATHING ---\n"
    for i, mf in enumerate(MINDFULNESS_EXERCISES, 1):
        hacks_text += f"{i}. {mf['name']} ({mf['duration']})\n"
        hacks_text += f"   - Steps: {mf['steps']}\n\n"

    # Create memory buffer for ZIP
    zip_buffer = io.BytesIO()
    
    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zip_file:
        zip_file.writestr("Mental_Wellness_Report.txt", report_text)
        zip_file.writestr("Study_Break_Schedule.txt", schedule_text)
        zip_file.writestr("Desk_Ergonomics_Guide.txt", hacks_text)
        
    zip_buffer.seek(0)
    
    return StreamingResponse(
        zip_buffer, 
        media_type="application/zip",
        headers={"Content-Disposition": f"attachment; filename={name}_Mental_Wellness_Report.zip"}
    )

# Compute absolute path to 'frontend' relative to server.py
current_dir = os.path.dirname(os.path.abspath(__file__))
workspace_dir = os.path.dirname(current_dir)
frontend_dir = os.path.join(workspace_dir, "frontend")

# Define routing
routes = [
    Route("/api/ping", endpoint=lambda r: JSONResponse({"status": "ok"}), methods=["GET"]),
    Route("/api/assess", endpoint=assess_wellness, methods=["POST"]),
    Route("/api/export-wellness-zip", endpoint=export_wellness_zip, methods=["POST"]),
    Mount("/", app=StaticFiles(directory=frontend_dir, html=True), name="static")
]

# Configure CORS
middleware = [
    Middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"]
    )
]

# Initialize Starlette Application
app = Starlette(
    debug=True,
    routes=routes,
    middleware=middleware
)

if __name__ == "__main__":
    import uvicorn
    print("Starting Manas backend server on http://127.0.0.1:8000...")
    uvicorn.run("server:app", host="127.0.0.1", port=8000, reload=True)
