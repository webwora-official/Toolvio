const exercises = {
    chest: [
        {
            name: "Push-ups",
            difficulty: "Beginner",
            equipment: "Bodyweight",
            instructions: [
                "Start in a plank position with hands shoulder-width apart",
                "Lower your body until chest nearly touches the floor",
                "Push back up to starting position",
                "Keep your core tight throughout the movement"
            ],
            tips: [
                "Keep your body in a straight line",
                "Don't let your hips sag or pike up",
                "Control the movement, don't rush"
            ]
        },
        {
            name: "Bench Press",
            difficulty: "Intermediate",
            equipment: "Barbell",
            instructions: [
                "Lie on bench with feet flat on floor",
                "Grip barbell slightly wider than shoulder-width",
                "Lower bar to chest with control",
                "Press bar back to starting position"
            ],
            tips: [
                "Keep shoulder blades retracted",
                "Don't bounce the bar off your chest",
                "Use a spotter for safety"
            ]
        },
        {
            name: "Dumbbell Flyes",
            difficulty: "Intermediate",
            equipment: "Dumbbells",
            instructions: [
                "Lie on bench holding dumbbells above chest",
                "Lower weights in wide arc until chest stretch",
                "Bring dumbbells back together above chest",
                "Keep slight bend in elbows throughout"
            ],
            tips: [
                "Focus on the stretch at the bottom",
                "Don't go too heavy",
                "Control the negative portion"
            ]
        }
    ],
    shoulders: [
        {
            name: "Shoulder Press",
            difficulty: "Beginner",
            equipment: "Dumbbells",
            instructions: [
                "Stand with dumbbells at shoulder height",
                "Press weights overhead until arms are straight",
                "Lower back to starting position with control",
                "Keep core engaged throughout"
            ],
            tips: [
                "Don't arch your back excessively",
                "Press in a straight line",
                "Start with lighter weights"
            ]
        },
        {
            name: "Lateral Raises",
            difficulty: "Beginner",
            equipment: "Dumbbells",
            instructions: [
                "Stand with dumbbells at your sides",
                "Raise arms out to sides until parallel to floor",
                "Lower with control back to starting position",
                "Keep slight bend in elbows"
            ],
            tips: [
                "Don't swing the weights",
                "Lead with your pinkies",
                "Control the tempo"
            ]
        }
    ],
    back: [
        {
            name: "Pull-ups",
            difficulty: "Intermediate",
            equipment: "Pull-up Bar",
            instructions: [
                "Hang from bar with palms facing away",
                "Pull your body up until chin clears bar",
                "Lower with control to starting position",
                "Keep core tight throughout"
            ],
            tips: [
                "Don't swing or use momentum",
                "Focus on pulling with your back",
                "Full range of motion is key"
            ]
        },
        {
            name: "Bent-over Rows",
            difficulty: "Intermediate",
            equipment: "Barbell",
            instructions: [
                "Bend at hips with slight knee bend",
                "Hold barbell with overhand grip",
                "Pull bar to lower chest/upper abdomen",
                "Lower with control"
            ],
            tips: [
                "Keep back straight",
                "Squeeze shoulder blades together",
                "Don't use too much weight initially"
            ]
        }
    ],
    biceps: [
        {
            name: "Bicep Curls",
            difficulty: "Beginner",
            equipment: "Dumbbells",
            instructions: [
                "Stand with dumbbells at your sides",
                "Curl weights up by flexing biceps",
                "Squeeze at the top",
                "Lower with control"
            ],
            tips: [
                "Don't swing the weights",
                "Keep elbows at your sides",
                "Focus on the squeeze"
            ]
        }
    ],
    triceps: [
        {
            name: "Tricep Dips",
            difficulty: "Beginner",
            equipment: "Bodyweight",
            instructions: [
                "Sit on edge of chair or bench",
                "Place hands beside hips",
                "Lower body by bending elbows",
                "Push back up to starting position"
            ],
            tips: [
                "Keep elbows close to body",
                "Don't go too low",
                "Control the movement"
            ]
        }
    ],
    abs: [
        {
            name: "Crunches",
            difficulty: "Beginner",
            equipment: "Bodyweight",
            instructions: [
                "Lie on back with knees bent",
                "Place hands behind head",
                "Lift shoulders off ground",
                "Lower back down with control"
            ],
            tips: [
                "Don't pull on your neck",
                "Focus on contracting abs",
                "Quality over quantity"
            ]
        },
        {
            name: "Plank",
            difficulty: "Beginner",
            equipment: "Bodyweight",
            instructions: [
                "Start in push-up position",
                "Lower to forearms",
                "Hold position keeping body straight",
                "Breathe normally"
            ],
            tips: [
                "Don't let hips sag",
                "Keep core tight",
                "Start with shorter holds"
            ]
        }
    ],
    quadriceps: [
        {
            name: "Squats",
            difficulty: "Beginner",
            equipment: "Bodyweight",
            instructions: [
                "Stand with feet shoulder-width apart",
                "Lower by bending knees and hips",
                "Go down until thighs parallel to floor",
                "Push through heels to stand up"
            ],
            tips: [
                "Keep chest up",
                "Don't let knees cave in",
                "Full range of motion"
            ]
        }
    ],
    hamstrings: [
        {
            name: "Romanian Deadlifts",
            difficulty: "Intermediate",
            equipment: "Barbell",
            instructions: [
                "Stand with barbell in front of thighs",
                "Hinge at hips, lowering bar",
                "Feel stretch in hamstrings",
                "Return to starting position"
            ],
            tips: [
                "Keep bar close to body",
                "Don't round your back",
                "Focus on hip hinge movement"
            ]
        }
    ],
    glutes: [
        {
            name: "Glute Bridges",
            difficulty: "Beginner",
            equipment: "Bodyweight",
            instructions: [
                "Lie on back with knees bent",
                "Lift hips by squeezing glutes",
                "Hold at top for a second",
                "Lower back down with control"
            ],
            tips: [
                "Squeeze glutes at the top",
                "Don't arch back excessively",
                "Feel the burn in your glutes"
            ]
        }
    ],
    calves: [
        {
            name: "Calf Raises",
            difficulty: "Beginner",
            equipment: "Bodyweight",
            instructions: [
                "Stand with feet hip-width apart",
                "Rise up onto balls of feet",
                "Hold for a second at top",
                "Lower back down slowly"
            ],
            tips: [
                "Get full range of motion",
                "Control the movement",
                "Feel the stretch at bottom"
            ]
        }
    ]
};

const muscleButtons = document.querySelectorAll('.muscle-btn');
const exercisesPanel = document.getElementById('exercisesPanel');
const exercisesGrid = document.getElementById('exercisesGrid');
const muscleTitle = document.getElementById('muscleTitle');
const exerciseDetail = document.getElementById('exerciseDetail');
const backBtn = document.getElementById('backBtn');

let currentMuscle = '';

muscleButtons.forEach(btn => {
    btn.addEventListener('click', () => showExercises(btn.dataset.muscle));
});

backBtn.addEventListener('click', () => {
    exerciseDetail.style.display = 'none';
    exercisesPanel.style.display = 'block';
});

function showExercises(muscle) {
    currentMuscle = muscle;
    const muscleExercises = exercises[muscle] || [];
    
    muscleTitle.textContent = muscle.charAt(0).toUpperCase() + muscle.slice(1) + ' Exercises';
    
    if (muscleExercises.length === 0) {
        exercisesGrid.innerHTML = '<div class="no-exercises">No exercises available for this muscle group yet.</div>';
        return;
    }
    
    exercisesGrid.innerHTML = muscleExercises.map((exercise, index) => `
        <div class="exercise-card" onclick="showExerciseDetail(${index})">
            <div class="exercise-card-header">
                <h4>${exercise.name}</h4>
                <div class="exercise-meta">
                    <span class="difficulty ${exercise.difficulty.toLowerCase()}">${exercise.difficulty}</span>
                    <span class="equipment">${exercise.equipment}</span>
                </div>
            </div>
            <div class="exercise-preview">
                <p>${exercise.instructions[0]}...</p>
            </div>
        </div>
    `).join('');
    
    muscleButtons.forEach(btn => btn.classList.remove('active'));
    const activeBtn = document.querySelector(`.muscle-btn[data-muscle="${muscle}"]`);
    if (activeBtn) activeBtn.classList.add('active');
}

function showExerciseDetail(index) {
    const exercise = exercises[currentMuscle][index];
    
    document.getElementById('exerciseName').textContent = exercise.name;
    document.getElementById('exerciseDifficulty').textContent = exercise.difficulty;
    document.getElementById('exerciseDifficulty').className = `difficulty ${exercise.difficulty.toLowerCase()}`;
    document.getElementById('exerciseEquipment').textContent = exercise.equipment;
    
    document.getElementById('exerciseInstructions').innerHTML = 
        exercise.instructions.map(instruction => `<li>${instruction}</li>`).join('');
    
    document.getElementById('exerciseTips').innerHTML = 
        exercise.tips.map(tip => `<li>${tip}</li>`).join('');
    
    exercisesPanel.style.display = 'none';
    exerciseDetail.style.display = 'block';
}