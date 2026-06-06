// Frontend Orchestrator: Manas Student Mental Wellness & Cognitive Tracker

// Global State
let currentStep = 1;
const studentData = {
    name: "Student",
    stream: "Other",
    target: "General Exams",
    mood: "Calm",
    sleep_hours: 7.0,
    study_hours: 6.0,
    sitting_duration: 1.5,
    intensity: 5
};

const cognitiveScores = {
    stroop_score: 0,
    stroop_times: [],
    digit_span_score: 0,
    reaction_time: 0
};

let radarChartInstance = null;

// Stress Relief Tips Database for Carousel
const stressTips = [
    {
        title: "Box Breathing (Sama Vritti)",
        shortDesc: "A rhythmic breathing pattern to down-regulate panic instantly.",
        desc: "Box Breathing is a powerful technique used by athletes, corporate leaders, and tactical teams to clear the mind, relax the body, and restore focus.",
        efficiency: "94% (Very High)",
        how: "1. Inhale deeply through your nose for 4 seconds.\n2. Hold your breath gently for 4 seconds.\n3. Exhale completely through your mouth for 4 seconds.\n4. Hold empty for 4 seconds.\n5. Repeat this cycle 4 to 5 times to decrease heart rate."
    },
    {
        title: "The 20-20-20 Vision Break",
        shortDesc: "Relieve digital eye strain and focal muscle fatigue.",
        desc: "Staring at books or monitors locks your visual muscles, causing headaches and dry eyes. This exercise resets focal flexibility.",
        efficiency: "88% (High)",
        how: "1. Every 20 minutes of study, look away from your screen or book.\n2. Focus on any object at least 20 feet away.\n3. Keep staring at it for at least 20 seconds.\n4. Blink naturally to rehydrate your eyes."
    },
    {
        title: "Progressive Muscle Relaxation",
        shortDesc: "Physically discharge tension stored in shoulders & neck.",
        desc: "Physical stress creates a feedback loop that heightens mental anxiety. PMR breaks this loop by forcing physical release.",
        efficiency: "90% (High)",
        how: "1. Inhale and shrug your shoulders up to your ears.\n2. Hold the tension tightly for 5 seconds.\n3. Exhale and drop them completely, releasing all tightness.\n4. Repeat for hands (fists) and feet (toes)."
    },
    {
        title: "5-4-3-2-1 Sensory Grounding",
        shortDesc: "Instantly interrupt panic loops and acute test anxiety.",
        desc: "Grounding shifts your focus away from racing thoughts and anchors your attention directly in your physical surroundings.",
        efficiency: "95% (Extreme)",
        how: "Acknowledge in your study room:\n- 5 things you can see\n- 4 things you can physically feel (e.g. desk texture)\n- 3 things you can hear\n- 2 things you can smell\n- 1 thing you can taste"
    },
    {
        title: "Hydration Cellular Refresh",
        shortDesc: "Drink warm water to boost general cognitive speed.",
        desc: "Even mild dehydration causes a 10% drop in memory and logic performance. A hydration break refreshes brain cells instantly.",
        efficiency: "82% (Moderate)",
        how: "1. Stand up and walk to the kitchen (this acts as a physical break).\n2. Pour a glass of warm water (optionally squeeze fresh lemon).\n3. Sip it slowly over 2 minutes, focusing on the sensory hydration."
    }
];

// Step Wizard Navigation
function goToStep(step) {
    // Basic validation
    if (currentStep === 1) {
        const nameInput = document.getElementById('input-name').value.trim();
        if (!nameInput) {
            alert("Please enter your name to proceed.");
            return;
        }
        studentData.name = nameInput;
        
        const checkedStreamEl = document.querySelector('input[name="input-stream"]:checked');
        const selectedStream = checkedStreamEl ? checkedStreamEl.value : "Other";
        if (selectedStream === 'Other') {
            const otherSpec = document.getElementById('input-other-stream').value.trim();
            studentData.stream = otherSpec ? `Other: ${otherSpec}` : "Other Stream";
        } else {
            studentData.stream = selectedStream;
        }
        
        studentData.target = document.getElementById('input-target').value.trim() || "General Exams";
    }
    
    if (currentStep === 3 && step === 4) {
        // Collect Habits input
        studentData.study_hours = parseFloat(document.getElementById('input-study-hours').value);
        studentData.sitting_duration = parseFloat(document.getElementById('input-sitting-duration').value);
        studentData.intensity = parseInt(document.getElementById('input-intensity').value);
        studentData.sleep_hours = parseFloat(document.getElementById('input-sleep-hours').value);
    }

    // Hide current panel, show next
    document.getElementById(`panel-${currentStep}`).classList.add('hidden');
    document.getElementById(`panel-${step}`).classList.remove('hidden');
    
    // Update dots
    document.getElementById(`step-dot-${currentStep}`).classList.remove('active');
    document.getElementById(`step-dot-${currentStep}`).classList.add('completed');
    document.getElementById(`step-dot-${step}`).classList.add('active');
    
    currentStep = step;
    
    // Initialize specific step behaviors
    if (step === 2) {
        startChatCheckin();
    } else if (step === 4) {
        startCognitiveAssessment();
    } else if (step === 5) {
        submitAssessmentAndShowDashboard();
    }
}

// ==========================================
// STEP 2: CONVERSATIONAL CHECK-IN LOGIC
// ==========================================
const chatQuestions = [
    {
        id: 1,
        question: "Hello! If you were to describe your current mood as weather, what would it be?",
        options: [
            { text: "☀️ Sunny", val: "Sunny" },
            { text: "🌫️ Hazy", val: "Hazy" },
            { text: "💨 Windy", val: "Windy" },
            { text: "⚡ Thunder Storm", val: "Thunder Storm" }
        ]
    },
    {
        id: 2,
        question: "Got it. How has your physical alertness and energy been today?",
        options: [
            { text: "🔋 Feeling Energetic & Sharp", val: "Energetic" },
            { text: "😐 Average / Steady", val: "Neutral" },
            { text: "🪫 Completely Drained", val: "Exhausted" }
        ]
    },
    {
        id: 3,
        question: "Have you experienced any sleep difficulty recently?",
        options: [
            { text: "😴 Slept Great", val: "Slept Well" },
            { text: "🥱 Interrupted / Light Sleep", val: "Restless" },
            { text: "🦉 Late Night / Insomnia", val: "Tired" }
        ]
    },
    {
        id: 4,
        question: "How are you coping with your target exam syllabus workload right now?",
        options: [
            { text: "😌 Calm & Organized", val: "Calm" },
            { text: "📈 Moderate Stress", val: "Stressed" },
            { text: "🚨 High Alert / Overwhelmed", val: "Overwhelmed" }
        ]
    }
];

let activeQuestionIndex = 0;

function startChatCheckin() {
    activeQuestionIndex = 0;
    const container = document.getElementById('chat-container');
    container.innerHTML = '';
    askNextChatQuestion();
}

function askNextChatQuestion() {
    if (activeQuestionIndex >= chatQuestions.length) {
        // Chat complete, show proceed button
        const container = document.getElementById('chat-container');
        const botDiv = document.createElement('div');
        botDiv.className = "chat-bubble-agent p-3 text-xs max-w-[85%] self-start animate-fade-in";
        botDiv.innerText = "Thank you for sharing. Let's look at your desk study habits next.";
        container.appendChild(botDiv);
        
        const optionsContainer = document.getElementById('chat-options-container');
        optionsContainer.innerHTML = `
            <button onclick="goToStep(3)" class="w-full flex items-center justify-center py-3 rounded-xl btn-calm-green font-semibold text-sm transition-all duration-300 shadow-md active:scale-98">
                Configure Study Habits
            </button>
        `;
        return;
    }
    
    const qData = chatQuestions[activeQuestionIndex];
    const container = document.getElementById('chat-container');
    
    const botDiv = document.createElement('div');
    botDiv.className = "chat-bubble-agent p-3 text-xs max-w-[85%] self-start animate-fade-in";
    botDiv.innerText = qData.question;
    container.appendChild(botDiv);
    
    // Render options
    const optionsContainer = document.getElementById('chat-options-container');
    optionsContainer.innerHTML = '';
    
    const gridDiv = document.createElement('div');
    gridDiv.className = "grid grid-cols-1 gap-2";
    
    qData.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = "w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold text-left transition-all active:scale-99";
        btn.innerText = opt.text;
        btn.addEventListener('click', () => handleChatResponse(opt.text, opt.val));
        gridDiv.appendChild(btn);
    });
    
    optionsContainer.appendChild(gridDiv);
}

function handleChatResponse(textResponse, valueResponse) {
    const container = document.getElementById('chat-container');
    
    // Render User Bubble
    const userDiv = document.createElement('div');
    userDiv.className = "chat-bubble-user p-3 text-xs max-w-[85%] self-end align-right animate-fade-in";
    userDiv.innerText = textResponse;
    container.appendChild(userDiv);
    
    // Save last response for mood, specifically mapping weather question (id: 1)
    const currentQuestion = chatQuestions[activeQuestionIndex];
    if (currentQuestion && currentQuestion.id === 1) {
        studentData.mood = valueResponse;
    }
    
    activeQuestionIndex++;
    
    // Disable inputs momentarily to simulate typing
    document.getElementById('chat-options-container').innerHTML = `
        <div class="text-center text-[10px] text-slate-400 font-semibold font-mono py-4">typing...</div>
    `;
    
    setTimeout(() => {
        askNextChatQuestion();
    }, 600);
}

// ==========================================
// STEP 4: COGNITIVE MINI-GAMES ENGINE
// ==========================================
let currentGame = "stroop"; // "stroop", "digit", "reaction"
let gameRound = 1;
let stroopStartTime = 0;

function startCognitiveAssessment() {
    currentGame = "stroop";
    gameRound = 1;
    cognitiveScores.stroop_score = 0;
    cognitiveScores.stroop_times = [];
    cognitiveScores.digit_span_score = 0;
    cognitiveScores.reaction_time = 0;
    
    runStroopRound();
}

function updateGameProgress(title, subtitle, percent) {
    document.getElementById('game-title').innerText = title;
    document.getElementById('game-subtitle').innerText = subtitle;
    document.getElementById('game-progress-bar').style.width = `${percent}%`;
}

// --- GAME 1: STROOP FOCUS TEST ---
const stroopColors = ["Red", "Blue", "Green", "Yellow"];
const stroopColorHexes = {
    "Red": "#ef4444",
    "Blue": "#3b82f6",
    "Green": "#10b981",
    "Yellow": "#f59e0b"
};

function runStroopRound() {
    updateGameProgress("Focus Stroop Test", `Round ${gameRound} of 5 (Selective Attention)`, (gameRound / 5) * 100);
    
    const playground = document.getElementById('game-playground');
    playground.innerHTML = '';
    
    // Pick mismatched text and font color
    const wordText = stroopColors[Math.floor(Math.random() * stroopColors.length)].toUpperCase();
    const fontColor = stroopColors[Math.floor(Math.random() * stroopColors.length)];
    
    const textEl = document.createElement('div');
    textEl.className = "text-4xl font-extrabold tracking-wider select-none mb-8";
    textEl.style.color = stroopColorHexes[fontColor];
    textEl.innerText = wordText;
    playground.appendChild(textEl);
    
    // Instruction label
    const instEl = document.createElement('div');
    instEl.className = "text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-4";
    instEl.innerText = "Select the color of the text ink:";
    playground.appendChild(instEl);
    
    // Buttons container
    const btnGrid = document.createElement('div');
    btnGrid.className = "grid grid-cols-2 gap-3 w-full max-w-xs";
    
    stroopColors.forEach(color => {
        const btn = document.createElement('button');
        btn.className = "color-btn py-3 px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white text-xs font-bold text-slate-800 text-center transition-all";
        btn.innerText = color;
        btn.addEventListener('click', () => handleStroopChoice(color, fontColor));
        btnGrid.appendChild(btn);
    });
    
    playground.appendChild(btnGrid);
    stroopStartTime = performance.now();
}

function handleStroopChoice(selectedColor, actualColor) {
    const elapsed = performance.now() - stroopStartTime;
    cognitiveScores.stroop_times.push(elapsed);
    
    if (selectedColor === actualColor) {
        cognitiveScores.stroop_score++;
    }
    
    if (gameRound < 5) {
        gameRound++;
        runStroopRound();
    } else {
        // Transition to Digit Memory
        gameRound = 1;
        currentGame = "digit";
        startDigitMemoryRound();
    }
}

// --- GAME 2: DIGIT SPAN MEMORY TEST ---
let currentSequence = [];

function startDigitMemoryRound() {
    const sequenceLength = 3 + gameRound;
    updateGameProgress("Digit Memory Span", `Round ${gameRound} of 3 (Working Memory)`, (gameRound / 3) * 100);
    
    const playground = document.getElementById('game-playground');
    playground.innerHTML = '';
    
    // Generate sequence
    currentSequence = [];
    for (let i = 0; i < sequenceLength; i++) {
        currentSequence.push(Math.floor(Math.random() * 10));
    }
    
    // Display sequence
    const seqEl = document.createElement('div');
    seqEl.className = "text-4xl font-mono font-black tracking-[0.5em] text-emerald-700 mb-6";
    seqEl.innerText = currentSequence.join(' ');
    playground.appendChild(seqEl);
    
    const hintEl = document.createElement('div');
    hintEl.className = "text-[10px] text-slate-400 font-bold uppercase tracking-wider";
    hintEl.innerText = "Memorize these digits in order...";
    playground.appendChild(hintEl);
    
    // Hide sequence after 1.5 seconds and show input
    setTimeout(() => {
        playground.innerHTML = '';
        
        const label = document.createElement('div');
        label.className = "text-sm font-bold text-slate-700 mb-4 font-heading";
        label.innerText = "Enter the digits you saw:";
        playground.appendChild(label);
        
        const input = document.createElement('input');
        input.type = "text";
        input.pattern = "[0-9]*";
        input.inputMode = "numeric";
        input.className = "text-center text-2xl font-mono font-bold border-2 border-emerald-300 focus:border-emerald-500 rounded-lg p-2 w-48 mb-4 focus:outline-none";
        playground.appendChild(input);
        input.focus();
        
        const submitBtn = document.createElement('button');
        submitBtn.className = "py-2 px-6 rounded-lg btn-calm-green text-xs font-bold transition-all shadow-md";
        submitBtn.innerText = "Submit";
        
        const checkAnswer = () => {
            const val = input.value.trim().replace(/\s/g, '');
            const correctStr = currentSequence.join('');
            
            if (val === correctStr) {
                cognitiveScores.digit_span_score = Math.max(cognitiveScores.digit_span_score, sequenceLength);
            }
            
            if (gameRound < 3) {
                gameRound++;
                startDigitMemoryRound();
            } else {
                currentGame = "reaction";
                startReactionTest();
            }
        };
        
        submitBtn.addEventListener('click', checkAnswer);
        input.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') checkAnswer();
        });
        
        playground.appendChild(submitBtn);
    }, 1500);
}

// --- GAME 3: REACTION ALERTNESS TEST ---
let reactionFlashTime = 0;
let reactionTimer = null;

function startReactionTest() {
    updateGameProgress("Alertness Speed Test", "Reaction time check (Cognitive Fatigue)", 100);
    
    const playground = document.getElementById('game-playground');
    playground.innerHTML = '';
    
    const container = document.createElement('div');
    container.className = "reaction-box reaction-wait text-slate-900 text-center rounded-xl";
    container.innerHTML = `
        <div class="space-y-1">
            <div class="text-xl font-bold font-heading">WAIT FOR GREEN...</div>
            <div class="text-[10px] uppercase tracking-wider text-slate-700 font-bold">Click immediately when it flashes</div>
        </div>
    `;
    
    const delay = 1500 + Math.random() * 2500;
    
    const startClickTime = () => {
        container.className = "reaction-box reaction-go text-slate-900 text-center rounded-xl";
        container.innerHTML = `
            <div class="space-y-1">
                <div class="text-3xl font-black font-heading tracking-wider">CLICK NOW!!!</div>
            </div>
        `;
        reactionFlashTime = performance.now();
    };
    
    reactionTimer = setTimeout(startClickTime, delay);
    
    container.addEventListener('click', () => {
        if (reactionFlashTime === 0) {
            clearTimeout(reactionTimer);
            alert("Clicked too early! Retrying...");
            startReactionTest();
        } else {
            const elapsed = performance.now() - reactionFlashTime;
            cognitiveScores.reaction_time = elapsed;
            
            container.className = "reaction-box reaction-result text-slate-800 text-center rounded-xl";
            container.innerHTML = `
                <div class="space-y-3">
                    <div>
                        <div class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Your Reaction Speed</div>
                        <div class="text-3xl font-mono font-black text-emerald-600">${Math.round(elapsed)} ms</div>
                    </div>
                    <button id="submit-game-btn" class="py-2.5 px-6 rounded-xl btn-calm-green text-xs font-bold transition-all shadow-md">
                        View Wellness Dashboard
                    </button>
                </div>
            `;
            
            container.querySelector('#submit-game-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                goToStep(5);
            });
        }
    });
    
    playground.appendChild(container);
}

// ==========================================
// STEP 5: WELLNESS DASHBOARD & CHARTS
// ==========================================
async function submitAssessmentAndShowDashboard() {
    const avgStroopTime = cognitiveScores.stroop_times.length > 0 
        ? cognitiveScores.stroop_times.reduce((a,b) => a+b, 0) / cognitiveScores.stroop_times.length
        : 1500;
        
    const payload = {
        name: studentData.name,
        stream: studentData.stream,
        target: studentData.target,
        mood: studentData.mood,
        sleep_hours: studentData.sleep_hours,
        study_hours: studentData.study_hours,
        sitting_duration: studentData.sitting_duration,
        intensity: studentData.intensity,
        
        stroop_score: cognitiveScores.stroop_score,
        stroop_avg_time: avgStroopTime,
        digit_span_score: cognitiveScores.digit_span_score,
        reaction_time: cognitiveScores.reaction_time
    };

    try {
        const response = await fetch('/api/assess', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            renderDashboard(data);
        } else {
            alert(data.error || "An error occurred compiling metrics.");
        }
    } catch (error) {
        alert("Failed to connect to backend server. Ensure it is running.");
    }
}

function renderDashboard(data) {
    if (!data) return;
    
    // 1. Populate Demographics
    document.getElementById('dash-student-name').innerText = data.name || "Student";
    
    const profileTitle = (data.profile && data.profile.title) ? data.profile.title : "Student";
    document.getElementById('dash-student-stream').innerHTML = `
        ${profileTitle} &bull; Target: ${data.target || "General Exams"}
    `;
    
    const moodEmojis = {
        "Energetic": "🔋 Energetic",
        "Neutral": "😐 Neutral",
        "Exhausted": "🪫 Drained",
        "Slept Well": "😴 Sleepy/Calm",
        "Restless": "🥱 Fatigued",
        "Tired": "🦉 Sleepy/Restless",
        "Calm": "😌 Calm & Focused",
        "Stressed": "📈 Anxious/Stressed",
        "Overwhelmed": "🚨 Overwhelmed",
        "Sunny": "☀️ Sunny Mood",
        "Hazy": "🌫️ Hazy Mood",
        "Windy": "💨 Windy Mood",
        "Thunder Storm": "⚡ Thunder Storm Mood"
    };
    const currentMood = data.mood || "Calm";
    document.getElementById('dash-student-mood').innerText = moodEmojis[currentMood] || currentMood;

    // 2. Score Badge
    const scores = data.scores || { wellness_score: 75 };
    const wellnessScore = scores.wellness_score !== undefined ? scores.wellness_score : 75;
    document.getElementById('dash-wellness-score').innerText = wellnessScore;
    document.getElementById('dash-score-circle').style.setProperty('--score-pct', wellnessScore);

    // CRITICAL FLASH WARNING CHECK
    const warnContainer = document.getElementById('dash-critical-warning');
    if (wellnessScore < 55) {
        warnContainer.className = "p-6 rounded-2xl border-2 border-red-500 bg-red-50/90 text-red-950 space-y-3 shadow-lg mb-6 animate-pulse";
        warnContainer.innerHTML = `
            <div class="flex items-center space-x-3 text-red-700">
                <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <h3 class="text-base font-bold font-heading">Critical Fatigue / Stress Warning!</h3>
            </div>
            <p class="text-xs font-semibold leading-relaxed">
                Your wellness score is critically low (<strong>${wellnessScore} / 100</strong>). Your cognitive reaction times and continuous sitting logs indicate severe mental exhaustion. <strong>Please step away from your books and screen immediately and take a rest!</strong>
            </p>
            <div class="pt-2 flex flex-col sm:flex-row gap-3">
                <a href="tel:18005990019" class="flex items-center justify-center px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm">
                    📞 Call Mental Health Support (Kiran: 1800-599-0019)
                </a>
                <a href="tel:1098" class="flex items-center justify-center px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition-all shadow-sm">
                    👧 Contact Child Support Helpline (1098)
                </a>
            </div>
        `;
        warnContainer.classList.remove('hidden');
    } else {
        warnContainer.classList.add('hidden');
        warnContainer.innerHTML = '';
    }

    // 3. Render Metric Radar Chart
    renderWellnessChart(scores);

    // 4. Render Advice
    const adviceList = document.getElementById('dash-advice-list');
    adviceList.innerHTML = '';
    const adviceArr = data.advice || [];
    adviceArr.forEach(adv => {
        const li = document.createElement('li');
        li.innerText = adv;
        adviceList.appendChild(li);
    });

    // 5. Render Stretches & Mindfulness
    const stretchesList = document.getElementById('dash-stretches-list');
    stretchesList.innerHTML = '';
    data.recommended_stretches.forEach(st => {
        const item = document.createElement('div');
        item.className = "p-3 rounded-xl bg-slate-50 border border-slate-100 flex flex-col space-y-1 shadow-sm";
        item.innerHTML = `
            <div class="flex justify-between items-center text-xs">
                <span class="font-bold text-slate-800">${st.name}</span>
                <span class="text-[9px] font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">${st.duration}</span>
            </div>
            <p class="text-[10px] text-slate-400">Target: ${st.target}</p>
            <p class="text-[11px] text-slate-600 mt-1">${st.steps}</p>
        `;
        stretchesList.appendChild(item);
    });

    const mindList = document.getElementById('dash-mindfulness-list');
    mindList.innerHTML = '';
    data.mindfulness.forEach(mf => {
        const item = document.createElement('div');
        item.className = "p-3 rounded-xl bg-slate-50 border border-slate-100 flex flex-col space-y-1 shadow-sm";
        item.innerHTML = `
            <div class="flex justify-between items-center text-xs">
                <span class="font-bold text-slate-800">${mf.name}</span>
                <span class="text-[9px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">${mf.duration}</span>
            </div>
            <p class="text-[11px] text-slate-600 mt-1">${mf.steps}</p>
        `;
        mindList.appendChild(item);
    });

    // 6. Render Stress Tips Carousel
    renderStressCarousel();
    
    // Auto-scroll the stress tips carousel
    startCarouselAutoScroll();

    // Bind ZIP Download Button
    document.getElementById('download-zip-btn').onclick = () => downloadWellnessZip(data);
}

// Render Stress Tips Carousel
function renderStressCarousel() {
    const container = document.getElementById('carousel-slides');
    container.innerHTML = '';
    
    stressTips.forEach((tip, idx) => {
        const slide = document.createElement('div');
        slide.className = "carousel-slide-item min-w-[250px] max-w-[250px] flex-shrink-0 bg-white p-4 rounded-xl cursor-pointer shadow-sm flex flex-col justify-between";
        slide.innerHTML = `
            <div>
                <h5 class="font-bold text-slate-800 text-xs">${tip.title}</h5>
                <p class="text-[11px] text-slate-500 mt-2 leading-relaxed font-medium">${tip.shortDesc}</p>
            </div>
            <span class="text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded mt-4 self-start font-mono">Expand Tip Details</span>
        `;
        slide.onclick = () => showTipDetail(idx);
        container.appendChild(slide);
    });
}

// Expand details of a tip clicked inside the carousel
window.showTipDetail = function(idx) {
    const tip = stressTips[idx];
    const box = document.getElementById('tip-detail-box');
    
    document.getElementById('tip-detail-title').innerText = tip.title;
    document.getElementById('tip-detail-efficiency').innerText = `Efficiency: ${tip.efficiency}`;
    document.getElementById('tip-detail-description').innerText = tip.desc;
    
    // Format instructions with newlines
    const stepsHtml = tip.how.split('\n').map(step => `<p class="mt-0.5">${step}</p>`).join('');
    document.getElementById('tip-detail-how').innerHTML = stepsHtml;
    
    box.classList.remove('hidden');
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
};

// Render Chart.js Radar Chart
function renderWellnessChart(scores) {
    const ctx = document.getElementById('wellnessRadarChart');
    if (!ctx) return;

    const labels = ["Sleep Quality", "Study Ergonomics", "Selective Focus", "Working Memory", "Mental Alertness"];
    const scoreData = [
        scores.sleep_score,
        scores.ergo_score,
        scores.focus_score,
        scores.memory_score,
        scores.alertness_score
    ];

    if (radarChartInstance) {
        radarChartInstance.destroy();
    }

    radarChartInstance = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Score Profile (0-100)',
                data: scoreData,
                backgroundColor: 'rgba(16, 185, 129, 0.2)', // Emerald tint fill
                borderColor: '#10b981',
                borderWidth: 2.5,
                pointBackgroundColor: '#047857',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#047857'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                r: {
                    angleLines: { color: 'rgba(44, 61, 42, 0.08)' },
                    grid: { color: 'rgba(44, 61, 42, 0.08)' },
                    pointLabels: {
                        color: '#546552',
                        font: { size: 10, weight: '700', family: 'Quicksand' }
                    },
                    ticks: {
                        color: '#546552',
                        backdropColor: 'transparent',
                        font: { size: 8, family: 'Quicksand' },
                        stepSize: 20
                    },
                    min: 0,
                    max: 100
                }
            }
        }
    });
}

// Download Wellness ZIP Package
async function downloadWellnessZip(assessData) {
    const btn = document.getElementById('download-zip-btn');
    const originalText = btn.innerHTML;
    
    btn.disabled = true;
    btn.innerHTML = `
        <svg class="h-4.5 w-4.5 animate-spin mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89M9 11l3 3m0 0l3-3m-3 3V3" />
        </svg>
        <span>Packaging ZIP...</span>
    `;

    try {
        const response = await fetch('/api/export-wellness-zip', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(assessData)
        });
        
        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${assessData.name}_Mental_Wellness_Package.zip`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } else {
            alert("Failed to export ZIP file.");
        }
    } catch (error) {
        alert("Network error exporting ZIP file.");
    } finally {
        btn.disabled = false;
        btn.innerHTML = originalText;
    }
}

// Modal Functions for Other Stream selection
window.openOtherStreamModal = function() {
    const modal = document.getElementById('other-stream-modal');
    const pageInput = document.getElementById('input-other-stream');
    const modalInput = document.getElementById('input-modal-other-stream');
    
    modalInput.value = pageInput.value;
    modal.classList.remove('hidden');
    modalInput.focus();
};

window.closeOtherStreamModal = function() {
    const modal = document.getElementById('other-stream-modal');
    modal.classList.add('hidden');
};

// Startup Listener
document.addEventListener('DOMContentLoaded', () => {
    // Other Stream input dialogue trigger
    const streamRadios = document.querySelectorAll('input[name="input-stream"]');
    streamRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            const otherContainer = document.getElementById('other-stream-container');
            if (e.target.value === 'Other') {
                openOtherStreamModal();
            } else {
                otherContainer.classList.add('hidden');
            }
        });
    });

    // Modal Save and Cancel handlers
    document.getElementById('modal-other-save-btn').addEventListener('click', () => {
        const modalInput = document.getElementById('input-modal-other-stream').value.trim();
        const pageInput = document.getElementById('input-other-stream');
        const otherContainer = document.getElementById('other-stream-container');
        
        if (!modalInput) {
            alert("Please tell us what you're doing, or choose Cancel.");
            return;
        }
        
        pageInput.value = modalInput;
        otherContainer.classList.remove('hidden');
        closeOtherStreamModal();
    });

    document.getElementById('modal-other-cancel-btn').addEventListener('click', () => {
        const pageInput = document.getElementById('input-other-stream');
        const otherRadio = document.querySelector('input[name="input-stream"][value="Other"]');
        const defaultRadio = document.querySelector('input[name="input-stream"][value="UPSC"]');
        
        if (!pageInput.value.trim()) {
            // Uncheck other, go back to UPSC default
            otherRadio.checked = false;
            defaultRadio.checked = true;
            document.getElementById('other-stream-container').classList.add('hidden');
        }
        closeOtherStreamModal();
    });
    
    // Also allow closing the modal when clicking outside the modal box
    document.getElementById('other-stream-modal').addEventListener('click', (e) => {
        if (e.target.id === 'other-stream-modal') {
            document.getElementById('modal-other-cancel-btn').click();
        }
    });
});

// Carousel Auto-Scrolling Mechanism
let carouselInterval = null;

window.startCarouselAutoScroll = function() {
    const container = document.getElementById('carousel-slides');
    if (!container) return;
    
    if (carouselInterval) clearInterval(carouselInterval);
    
    const scrollStep = () => {
        const maxScroll = container.scrollWidth - container.clientWidth;
        if (container.scrollLeft >= maxScroll - 10) {
            container.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
            container.scrollBy({ left: 240, behavior: 'smooth' });
        }
    };
    
    carouselInterval = setInterval(scrollStep, 3500); // Shift every 3.5 seconds
    
    // Pause auto-scroll when user hovers or touches
    container.onmouseenter = () => clearInterval(carouselInterval);
    container.onmouseleave = () => {
        clearInterval(carouselInterval);
        carouselInterval = setInterval(scrollStep, 3500);
    };
    container.ontouchstart = () => clearInterval(carouselInterval);
};
