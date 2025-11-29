const gameData = {
    stages: [
        {
            name: 'start',
            intro: 'tv.mp4',
            main: 'St/start.mp4',
            choices: {
                teeth: 'St/start2.mp4',
                eyes: 'St/start3.mp4',
                hands: 'St/start4.mp4',
                armpits: 'St/Start5.mp4'
            },
            secondChoice: 'St/start6.mp4',
            final: {
                eliminate: 'St/start8.mp4',
                admit: 'St/start7.mp4'
            }
        },
        {
            name: 'bub',
            main: 'bub/bub.mp4',
            choices: {
                teeth: 'bub/bub1.mp4',
                eyes: 'bub/bub2.mp4',
                hands: 'bub/bub3.mp4',
                armpits: 'bub/bub4.mp4'
            },
            middle: 'bub/bub5.mp4',
            final: {
                eliminate: 'bub/bub7.mp4',
                admit: 'bub/bub6.mp4'
            }
        },
        {
            name: 'pid',
            main: 'pidj/pid.mp4',
            choices: {
                teeth: 'pidj/pid1.mp4',
                eyes: 'pidj/pid2.mp4',
                hands: 'pidj/pid3.mp4',
                armpits: 'pidj/pid4.mp4'
            },
            middle: 'pidj/pid5.mp4',
            final: {
                eliminate: 'pidj/pid7.mp4',
                admit: 'pidj/pid6.mp4'
            }
        },
        {
            name: 'kk',
            main: 'kk/kk.mp4',
            choices: {
                teeth: 'kk/kk1.mp4',
                eyes: 'kk/kk2.mp4',
                hands: 'kk/kk3.mp4',
                armpits: 'kk/kk4.mp4'
            },
            middle: 'kk/kk5.mp4',
            final: {
                eliminate: 'kk/kk7.mp4',
                admit: 'kk/kk6.mp4'
            }
        },
        {
            name: 'prik',
            main: 'prik/prik.mp4',
            choices: {
                teeth: 'prik/prik1.mp4',
                eyes: 'prik/prik2.mp4',
                hands: 'prik/prik3.mp4',
                armpits: 'prik/prik4.mp4'
            },
            middle: 'prik/prik5.mp4',
            final: {
                eliminate: 'prik/prik9.mp4',
                admit: 'prik/prok6.mp4'
            }
        }
    ]
};

let currentStage = 0;
let firstChoice = null;
let choiceCount = 0;

let stats = {
    humansPassed: 0,
    aliensPressed: 0,
    humansKilled: 0,
    aliensKilled: 0
};

const characterTypes = {
    start: 'human',
    bub: 'alien',
    pid: 'human',
    kk: 'human',
    prik: 'alien'
};

const homeScreen = document.getElementById('home');
const videoScreen = document.getElementById('videoScreen');
const choiceScreen = document.getElementById('choiceScreen');
const finalChoiceScreen = document.getElementById('finalChoiceScreen');
const mainVideo = document.getElementById('mainVideo');
const startButton = document.getElementById('startButton');
const choiceButtons = document.querySelectorAll('.choice-button[data-choice]');
const finalButtons = document.querySelectorAll('.choice-button[data-final]');
const menuMusic = document.getElementById('menuMusic');

menuMusic.volume = 0.5;

function playMenuMusic() {
    menuMusic.currentTime = 0;
    menuMusic.play().catch(e => console.log('Music play failed:', e));
}

function stopMenuMusic() {
    menuMusic.pause();
    menuMusic.currentTime = 0;
}

document.body.addEventListener('click', () => {
    if (homeScreen.classList.contains('active') && menuMusic.paused) {
        playMenuMusic();
    }
}, { once: true });

function showScreen(screen) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    screen.classList.add('active');
    
    if (screen === homeScreen) {
        playMenuMusic();
    }
}

function playVideo(videoPath, onEndCallback) {
    stopMenuMusic();
    mainVideo.src = videoPath;
    showScreen(videoScreen);
    mainVideo.play();
    
    mainVideo.onended = () => {
        if (onEndCallback) {
            onEndCallback();
        }
    };
}

startButton.addEventListener('click', () => {
    stopMenuMusic();
    startGame();
});

function showChoices() {
    showScreen(choiceScreen);
}

choiceButtons.forEach(button => {
    button.addEventListener('click', () => {
        const choice = button.dataset.choice;
        const stage = gameData.stages[currentStage];
        
        choiceCount++;
        
        if (choiceCount === 1) {
            firstChoice = choice;
            playVideo(stage.choices[choice], showChoices);
        } 
        else if (choiceCount === 2) {
            if (choice === firstChoice) {
                playVideo(stage.choices[choice], showChoices);
                choiceCount = 1;
            } else {
                playVideo(stage.choices[choice], () => {
                    if (stage.secondChoice) {
                        playVideo(stage.secondChoice, showFinalChoice);
                    } 
                    else if (stage.middle) {
                        playVideo(stage.middle, showFinalChoice);
                    } else {
                        showFinalChoice();
                    }
                });
            }
        }
    });
});

function showFinalChoice() {
    showScreen(finalChoiceScreen);
}

finalButtons.forEach(button => {
    button.addEventListener('click', () => {
        const finalChoice = button.dataset.final;
        const stage = gameData.stages[currentStage];
        const characterType = characterTypes[stage.name];
        
        if (finalChoice === 'eliminate') {
            if (characterType === 'alien') {
                stats.aliensKilled++;
            } else {
                stats.humansKilled++;
            }
        } else {
            if (characterType === 'alien') {
                stats.aliensPressed++;
            } else {
                stats.humansPassed++;
            }
        }
        
        playVideo(stage.final[finalChoice], () => {
            currentStage++;
            choiceCount = 0;
            firstChoice = null;
            
            if (currentStage < gameData.stages.length) {
                const nextStage = gameData.stages[currentStage];
                playVideo(nextStage.main, showChoices);
            } else {
                showStatistics();
            }
        });
    });
});

function showStatistics() {
    const isVictory = stats.aliensPressed === 0;
    
    const resultClass = isVictory ? 'victory' : 'defeat';
    const resultText = isVictory ? 'ПОБЕДА' : 'ПОРАЖЕНИЕ';
    const resultMessage = isVictory 
        ? 'Вы успешно остановили всех пришельцев!' 
        : 'Пришельцы проникли на объект...';
    
    const statsHTML = `
        <div class="stats-container ${resultClass}">
            <div class="result-banner ${resultClass}">
                <h2 class="result-title">${resultText}</h2>
                <p class="result-message">${resultMessage}</p>
            </div>
            
            <div class="stats-grid">
                <div class="stats-box humans">
                    <div class="stats-icon">👤</div>
                    <h3>Люди</h3>
                    <div class="stats-line">
                        <span>Пропущено:</span>
                        <span class="stats-value">${stats.humansPassed}</span>
                    </div>
                    <div class="stats-line">
                        <span>Убито:</span>
                        <span class="stats-value kill">${stats.humansKilled}</span>
                    </div>
                </div>
                <div class="stats-box aliens">
                    <div class="stats-icon">👽</div>
                    <h3>Пришельцы</h3>
                    <div class="stats-line">
                        <span>Пропущено:</span>
                        <span class="stats-value danger">${stats.aliensPressed}</span>
                    </div>
                    <div class="stats-line">
                        <span>Убито:</span>
                        <span class="stats-value success">${stats.aliensKilled}</span>
                    </div>
                </div>
            </div>
            <button id="restartButton" class="restart-button">
                <span class="button-glow"></span>
                Играть снова
            </button>
        </div>
    `;
    
    homeScreen.innerHTML = statsHTML;
    
    showScreen(homeScreen);
    
    document.getElementById('restartButton').addEventListener('click', () => {
        stats = {
            humansPassed: 0,
            aliensPressed: 0,
            humansKilled: 0,
            aliensKilled: 0
        };
        
        homeScreen.innerHTML = `
            <h1 class="game-title">Найди меня</h1>
            <button id="startButton" class="start-button">Начать игру</button>
        `;
        
        document.getElementById('startButton').addEventListener('click', startGame);
    });
}

function startGame() {
    currentStage = 0;
    firstChoice = null;
    choiceCount = 0;
    
    const stage = gameData.stages[currentStage];
    
    if (stage.intro) {
        playVideo(stage.intro, () => {
            playVideo(stage.main, showChoices);
        });
    } else {
        playVideo(stage.main, showChoices);
    }
}

mainVideo.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});
