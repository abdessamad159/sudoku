// ========== العناصر الرئيسية ==========
const gameBoard = document.getElementById('gameBoard');
const startScreen = document.getElementById('startScreen');
const winScreen = document.getElementById('winScreen');
const startBtn = document.getElementById('startBtn');
const playAgainBtn = document.getElementById('playAgainBtn');
const hintBtn = document.getElementById('hintBtn');
const resetBtn = document.getElementById('resetBtn');
const modeBtn = document.getElementById('modeBtn');
const timerElement = document.getElementById('timer');
const errorsElement = document.getElementById('errors');
const difficultyElement = document.getElementById('difficulty');
const finalTimeElement = document.getElementById('finalTime');
const finalErrorsElement = document.getElementById('finalErrors');
const finalDifficultyElement = document.getElementById('finalDifficulty');
const congratsMessageElement = document.getElementById('congratsMessage');
const techniqueInfoElement = document.getElementById('techniqueInfo');
const techniqueTextElement = document.getElementById('techniqueText');
const diffButtons = document.querySelectorAll('.diff-btn');
const numButtons = document.querySelectorAll('.num-btn');
const starsContainer = document.getElementById('stars');

// ========== متغيرات اللعبة ==========
let selectedCell = null;
let startTime = null;
let timerInterval = null;
let errors = 0;
let currentDifficulty = 'easy';
let gameGrid = [];
let solutionGrid = [];
let initialGrid = [];
let candidateMode = false;
let candidates = [];
let lastTechnique = '';

// ========== إنشاء النجوم الخلفية ==========
function createStars() {
    for (let i = 0; i < 150; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.width = `${Math.random() * 3}px`;
        star.style.height = star.style.width;
        star.style.left = `${Math.random() * 100}%`;
        star.style.top = `${Math.random() * 100}%`;
        star.style.animationDelay = `${Math.random() * 5}s`;
        starsContainer.appendChild(star);
    }
}

// ========== وظائف اللعبة الرئيسية ==========

// إنشاء لوحة اللعبة
function createBoard() {
    gameBoard.innerHTML = '';
    
    for (let i = 0; i < 81; i++) {
        const cell = document.createElement('div');
        cell.classList.add('cell');
        cell.dataset.index = i;
        
        if (candidateMode) {
            cell.classList.add('candidate-mode');
            for (let j = 1; j <= 9; j++) {
                const candidate = document.createElement('div');
                candidate.className = 'candidate-number';
                candidate.textContent = j;
                candidate.dataset.number = j;
                cell.appendChild(candidate);
            }
        }
        
        cell.addEventListener('click', () => selectCell(i));
        
        gameBoard.appendChild(cell);
    }
}

// توليد شبكة سودوكو
function generateSudoku(difficulty) {
    const solvedGrid = generateCompleteSudoku();
    const puzzle = createPuzzle(solvedGrid, difficulty);
    
    solutionGrid = JSON.parse(JSON.stringify(solvedGrid));
    initialGrid = JSON.parse(JSON.stringify(puzzle));
    gameGrid = JSON.parse(JSON.stringify(puzzle));
    
    initializeCandidates();
    updateBoard();
}

// تحديث لوحة اللعبة
function updateBoard() {
    const cells = document.querySelectorAll('.cell');
    
    for (let i = 0; i < 81; i++) {
        const row = Math.floor(i / 9);
        const col = i % 9;
        const value = gameGrid[row][col];
        
        if (candidateMode) {
            const cell = cells[i];
            const candidateNumbers = cell.querySelectorAll('.candidate-number');
            
            candidateNumbers.forEach(candidate => {
                const num = parseInt(candidate.dataset.number);
                if (value !== 0) {
                    candidate.style.display = 'none';
                } else {
                    candidate.style.display = 'flex';
                    if (candidates[row][col].has(num)) {
                        candidate.classList.add('active');
                    } else {
                        candidate.classList.remove('active');
                    }
                }
            });
            
            if (value !== 0) {
                cell.textContent = value;
            }
        } else {
            cells[i].textContent = value === 0 ? '' : value;
        }
        
        if (initialGrid[row][col] !== 0) {
            cells[i].classList.add('fixed');
        } else {
            cells[i].classList.remove('fixed');
        }
        
        cells[i].classList.remove('error');
    }
}

// تهيئة نظام المرشحات
function initializeCandidates() {
    candidates = Array(9).fill().map(() => 
        Array(9).fill().map(() => new Set([1,2,3,4,5,6,7,8,9]))
    );
    
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            if (gameGrid[row][col] !== 0) {
                updateCandidates(row, col, gameGrid[row][col]);
            }
        }
    }
}

// تحديث المرشحات
function updateCandidates(row, col, num) {
    for (let c = 0; c < 9; c++) {
        candidates[row][c].delete(num);
    }
    
    for (let r = 0; r < 9; r++) {
        candidates[r][col].delete(num);
    }
    
    const startRow = Math.floor(row / 3) * 3;
    const startCol = Math.floor(col / 3) * 3;
    
    for (let r = startRow; r < startRow + 3; r++) {
        for (let c = startCol; c < startCol + 3; c++) {
            candidates[r][c].delete(num);
        }
    }
    
    candidates[row][col].clear();
}

// تحديد خلية
function selectCell(index) {
    const cells = document.querySelectorAll('.cell');
    const row = Math.floor(index / 9);
    const col = index % 9;
    
    if (initialGrid[row][col] !== 0) return;
    
    if (selectedCell !== null) {
        cells[selectedCell].classList.remove('selected');
    }
    
    selectedCell = index;
    cells[selectedCell].classList.add('selected');
    
    updateTechniqueInfo();
}

// إدخال رقم
function inputNumber(number) {
    if (selectedCell === null) return;
    
    const row = Math.floor(selectedCell / 9);
    const col = selectedCell % 9;
    
    if (initialGrid[row][col] !== 0) return;
    
    const cells = document.querySelectorAll('.cell');
    
    if (number === 0) {
        gameGrid[row][col] = 0;
        if (candidateMode) {
            initializeCandidates();
            updateBoard();
        } else {
            cells[selectedCell].textContent = '';
        }
        cells[selectedCell].classList.remove('error');
    } else {
        gameGrid[row][col] = number;
        
        if (candidateMode) {
            updateCandidates(row, col, number);
            updateBoard();
        } else {
            cells[selectedCell].textContent = number;
        }
        
        if (number !== solutionGrid[row][col]) {
            cells[selectedCell].classList.add('error');
            errors++;
            errorsElement.textContent = errors;
        } else {
            cells[selectedCell].classList.remove('error');
            cells[selectedCell].classList.add('completed-cell');
            setTimeout(() => {
                cells[selectedCell].classList.remove('completed-cell');
            }, 500);
        }
    }
    
    checkWin();
    updateTechniqueInfo();
}

// التحقق من الفوز
function checkWin() {
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            if (gameGrid[row][col] !== solutionGrid[row][col]) {
                return false;
            }
        }
    }
    
    winGame();
    return true;
}

// بدء المؤقت
function startTimer() {
    startTime = new Date();
    timerInterval = setInterval(updateTimer, 1000);
}

// تحديث المؤقت
function updateTimer() {
    const currentTime = new Date();
    const elapsedTime = Math.floor((currentTime - startTime) / 1000);
    const minutes = Math.floor(elapsedTime / 60);
    const seconds = elapsedTime % 60;
    
    timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// إيقاف المؤقت
function stopTimer() {
    clearInterval(timerInterval);
}

// الفوز باللعبة
function winGame() {
    stopTimer();
    
    const messages = {
        easy: [
            "ممتاز! لقد أكملت المستوى السهل بنجاح!",
            "رائع! أنت تبلي بلاءً حسناً في عالم السودوكو!",
            "إنجاز رائع! المستوى السهل لم يكن صعباً عليك!"
        ],
        medium: [
            "تهانينا! لقد تخطيت المستوى المتوسط بنجاح!",
            "مذهل! مهاراتك في السودوكو تتحسن بسرعة!",
            "إنجاز مميز! المستوى المتوسط كان تحدياً حقيقياً!"
        ],
        hard: [
            "مذهل! لقد هزمت المستوى الصعب! أنت بطل السودوكو!",
            "لا يصدق! مهاراتك في السودوكو استثنائية!",
            "إنجاز أسطوري! المستوى الصعب لم يكن صعباً enough!"
        ],
        expert: [
            "أسطوري! لقد سيطرت على مستوى الخبراء! أنت سيد السودوكو!",
            "لا يُصدق! مهاراتك تفوق الخيال! أنت عبقرية الأرقام!",
            "إنجاز كوني! مستوى الخبراء كان مجرد لعبة بين يديك!"
        ]
    };
    
    const messageList = messages[currentDifficulty];
    const randomMessage = messageList[Math.floor(Math.random() * messageList.length)];
    congratsMessageElement.textContent = randomMessage;
    
    finalTimeElement.textContent = timerElement.textContent;
    finalErrorsElement.textContent = errors;
    finalDifficultyElement.textContent = 
        currentDifficulty === 'easy' ? 'سهل' :
        currentDifficulty === 'medium' ? 'متوسط' :
        currentDifficulty === 'hard' ? 'صعب' : 'خبير';
    
    winScreen.classList.remove('hidden');
}

// إعادة تعيين اللعبة
function resetGame() {
    gameGrid = JSON.parse(JSON.stringify(initialGrid));
    initializeCandidates();
    updateBoard();
    
    errors = 0;
    errorsElement.textContent = errors;
    
    if (selectedCell !== null) {
        document.querySelectorAll('.cell')[selectedCell].classList.remove('selected');
        selectedCell = null;
    }
    
    stopTimer();
    startTimer();
    updateTechniqueInfo();
}

// تبديل وضع اللعبة
function toggleMode() {
    candidateMode = !candidateMode;
    modeBtn.innerHTML = candidateMode ? 
        '<i class="fas fa-pencil-alt"></i> وضع المرشحات' : 
        '<i class="fas fa-edit"></i> وضع العادي';
    
    if (candidateMode) {
        gameBoard.classList.add('candidate-mode');
    } else {
        gameBoard.classList.remove('candidate-mode');
    }
    
    createBoard();
    updateBoard();
    
    if (selectedCell !== null) {
        document.querySelectorAll('.cell')[selectedCell].classList.add('selected');
    }
}

// تحديث معلومات التقنية
function updateTechniqueInfo() {
    if (selectedCell === null) {
        techniqueTextElement.textContent = 'اختر خلية لبدء اللعبة';
        return;
    }
    
    const row = Math.floor(selectedCell / 9);
    const col = selectedCell % 9;
    
    if (gameGrid[row][col] !== 0) {
        techniqueTextElement.textContent = `خلية مكتملة: ${gameGrid[row][col]}`;
        return;
    }
    
    const solver = new AdvancedSolver(gameGrid);
    const move = solver.findEasyMove();
    
    if (move && move.row === row && move.col === col) {
        techniqueTextElement.textContent = `تقنية: ${move.technique} - الرقم ${move.num}`;
        lastTechnique = move.technique;
    } else {
        const candidateCount = candidates[row][col].size;
        techniqueTextElement.textContent = `مرشحات متاحة: ${candidateCount} - ${lastTechnique ? `آخر تقنية: ${lastTechnique}` : 'استخدم التلميح للمساعدة'}`;
    }
}

// تقديم تلميح متقدم
function giveHint() {
    if (selectedCell === null) {
        // إذا لم تكن هناك خلية محددة، ابحث عن أفضل حركة
        const solver = new AdvancedSolver(gameGrid);
        const move = solver.findEasyMove();
        
        if (move) {
            // تحديد الخلية المقترحة
            if (selectedCell !== null) {
                document.querySelectorAll('.cell')[selectedCell].classList.remove('selected');
            }
            
            selectedCell = move.row * 9 + move.col;
            document.querySelectorAll('.cell')[selectedCell].classList.add('selected');
            
            techniqueTextElement.textContent = `تلميح: ${move.technique} - أدخل الرقم ${move.num}`;
            lastTechnique = move.technique;
        }
        return;
    }
    
    const row = Math.floor(selectedCell / 9);
    const col = selectedCell % 9;
    
    if (initialGrid[row][col] !== 0) return;
    
    if (gameGrid[row][col] !== solutionGrid[row][col]) {
        gameGrid[row][col] = solutionGrid[row][col];
        updateCandidates(row, col, solutionGrid[row][col]);
        updateBoard();
        
        const cells = document.querySelectorAll('.cell');
        cells[selectedCell].classList.add('completed-cell');
        setTimeout(() => {
            cells[selectedCell].classList.remove('completed-cell');
        }, 500);
        
        techniqueTextElement.textContent = `تم تصحيح الخلية إلى ${solutionGrid[row][col]}`;
        checkWin();
    } else {
        techniqueTextElement.textContent = 'هذه الخلية صحيحة بالفعل!';
    }
}

// بدء اللعبة
function startGame() {
    startScreen.classList.add('hidden');
    generateSudoku(currentDifficulty);
    startTimer();
}

// إعداد الأحداث
function setupEventListeners() {
    startBtn.addEventListener('click', startGame);
    playAgainBtn.addEventListener('click', () => {
        winScreen.classList.add('hidden');
        resetGame();
    });
    
    hintBtn.addEventListener('click', giveHint);
    resetBtn.addEventListener('click', resetGame);
    modeBtn.addEventListener('click', toggleMode);
    
    diffButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            diffButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentDifficulty = btn.dataset.diff;
            difficultyElement.textContent = 
                currentDifficulty === 'easy' ? 'سهل' :
                currentDifficulty === 'medium' ? 'متوسط' :
                currentDifficulty === 'hard' ? 'صعب' : 'خبير';
            
            if (gameGrid.length > 0) {
                generateSudoku(currentDifficulty);
                resetGame();
            }
        });
    });
    
    numButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            inputNumber(parseInt(btn.dataset.number));
        });
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.key >= '1' && e.key <= '9') {
            inputNumber(parseInt(e.key));
        } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
            inputNumber(0);
        } else if (e.key === 'h' || e.key === 'H') {
            giveHint();
        } else if (e.key === 'r' || e.key === 'R') {
            resetGame();
        } else if (e.key === 'm' || e.key === 'M') {
            toggleMode();
        }
    });
}

// تهيئة اللعبة
function init() {
    createStars();
    createBoard();
    setupEventListeners();
}

// بدء التطبيق
init();