let piles = [];
let initialPileCount = 0;
let initialMaxPile = 1;
let gameMode = 'pvc';
let aiDifficulty = 'hard'; // 'easy' | 'medium' | 'hard'
let firstTurn = 1; // 1: Người/P1, 2: Máy/P2
let genStyle = 'staircase'; // 'staircase' | 'random'
let currentPlayer = 1;
let selectedPileIndex = -1;
let selectedItemsCount = 0;
let lastSetupCount = '';
let viewMode = 'skyline'; // 'skyline' | 'grid'
let lastModifiedPile = -1;
let turnCount = 0;
let elapsedSeconds = 0;
let timerInterval = null;
let aiTimerId = null;
let winTimerId = null;
let isAiThinking = false;
let soundEnabled = true;
let showNimSumPanel = false;
let moveHistory = [];
let undoStack = [];
let previewPiles = [];

const LOCAL_SAVE_KEY = 'nim_ct239_save_v2';

// Biến hỗ trợ giữ nguyên số lượng đã chọn khi người dùng double-click vào vùng màu đỏ đã chọn
let pendingDblClickState = {
    pileIndex: -1,
    count: 0,
    timestamp: 0
};

// DOM Elements
const setupScreen = document.getElementById('setup-screen');
const gameScreen = document.getElementById('game-screen');
const winnerScreen = document.getElementById('winner-screen');

const startGameBtn = document.getElementById('start-game-btn');
const loadGameBtn = document.getElementById('load-game-btn');
const resetBtn = document.getElementById('reset-btn');
const confirmBtn = document.getElementById('confirm-btn');
const backHomeBtn = document.getElementById('back-home-btn');
const playAgainBtn = document.getElementById('play-again-btn');

const navModeInfo = document.getElementById('nav-mode-info');
const displayMode = document.getElementById('display-mode');
const soundToggleBtn = document.getElementById('sound-toggle-btn');

const modeCards = document.querySelectorAll('.mode-card');
const gameModeInput = document.getElementById('game-mode-select');
const pvcOptionsBox = document.getElementById('pvc-options');
const diffButtons = document.querySelectorAll('#difficulty-group .seg-btn');
const firstTurnButtons = document.querySelectorAll('#first-turn-group .seg-btn');
const genStyleButtons = document.querySelectorAll('#gen-style-group .seg-btn');
const setupHint = document.getElementById('setup-hint');

const pileCountInput = document.getElementById('pile-count-input');
const presetChips = document.querySelectorAll('.preset-chip');
const rerollPreviewBtn = document.getElementById('reroll-preview-btn');
const setupPreviewBars = document.getElementById('setup-preview-bars');
const previewPilesCount = document.getElementById('preview-piles-count');
const previewTotalItems = document.getElementById('preview-total-items');
const previewNimSum = document.getElementById('preview-nim-sum');
const previewRenderMode = document.getElementById('preview-render-mode');

const currentTurnSpan = document.getElementById('current-turn');
const turnDot = document.getElementById('turn-dot');
const aiDiffTag = document.getElementById('ai-diff-tag');
const remainingPilesStat = document.getElementById('remaining-piles-stat');
const totalItemsStat = document.getElementById('total-items-stat');
const turnCountStat = document.getElementById('turn-count-stat');
const timerStat = document.getElementById('timer-stat');
const lastActionMsg = document.getElementById('last-action-msg');

const toggleNimsumBtn = document.getElementById('toggle-nimsum-btn');
const nimsumPanel = document.getElementById('nimsum-panel');
const nimsumValueChip = document.getElementById('nimsum-value-chip');
const nimsumStatusBadge = document.getElementById('nimsum-status-badge');
const nimsumHintText = document.getElementById('nimsum-hint-text');

const undoBtn = document.getElementById('undo-btn');
const historyToggleBtn = document.getElementById('history-toggle-btn');
const historyDrawer = document.getElementById('history-drawer');
const closeHistoryBtn = document.getElementById('close-history-btn');
const historyList = document.getElementById('history-list');

const pilesContainer = document.getElementById('piles-container');
const boardTooltip = document.getElementById('board-tooltip');
const aiThinkingBanner = document.getElementById('ai-thinking-banner');

const viewSkylineBtn = document.getElementById('view-skyline-btn');
const viewGridBtn = document.getElementById('view-grid-btn');

const selectionInfo = document.getElementById('selection-info');
const selectionAdjuster = document.getElementById('selection-adjuster');
const decQtyBtn = document.getElementById('dec-qty-btn');
const incQtyBtn = document.getElementById('inc-qty-btn');
const qtySlider = document.getElementById('qty-slider');
const qtyNumberInput = document.getElementById('qty-number-input');
const maxQtyBtn = document.getElementById('max-qty-btn');

const winnerName = document.getElementById('winner-name');
const winnerIcon = document.getElementById('winner-icon');
const winnerDetail = document.getElementById('winner-detail');
const winStatTurns = document.getElementById('win-stat-turns');
const winStatTime = document.getElementById('win-stat-time');
const winStatPiles = document.getElementById('win-stat-piles');
const winStatMode = document.getElementById('win-stat-mode');
const confettiCanvas = document.getElementById('confetti-canvas');

// Modal Luật chơi
const rulesModal = document.getElementById('rules-modal');
const openRulesNavBtn = document.getElementById('open-rules-nav-btn');
const openRulesSetupBtn = document.getElementById('open-rules-setup-btn');
const closeRulesBtn = document.getElementById('close-rules-btn');
const gotItRulesBtn = document.getElementById('got-it-rules-btn');

// ================= ÂM THANH WEB AUDIO API (KHÔNG CẦN FILE NGOÀI) =================
let audioCtx = null;

function playTone(freq, duration = 0.07, type = 'sine', volume = 0.06, delay = 0) {
    if (!soundEnabled) return;
    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        if (!audioCtx) audioCtx = new AudioContextClass();
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const startTime = audioCtx.currentTime + delay;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, startTime);
        gain.gain.setValueAtTime(volume, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(startTime);
        osc.stop(startTime + duration + 0.01);
    } catch (e) {
        // Bỏ qua nếu môi trường không hỗ trợ Web Audio
    }
}

function playSoundEffect(kind) {
    if (!soundEnabled) return;
    if (kind === 'select') {
        playTone(540, 0.045, 'triangle', 0.04);
    } else if (kind === 'take') {
        playTone(440, 0.06, 'sine', 0.06, 0);
        playTone(620, 0.08, 'sine', 0.05, 0.04);
    } else if (kind === 'ai') {
        playTone(360, 0.06, 'triangle', 0.05, 0);
        playTone(290, 0.08, 'triangle', 0.05, 0.05);
    } else if (kind === 'undo') {
        playTone(480, 0.05, 'sine', 0.04, 0);
        playTone(380, 0.07, 'sine', 0.04, 0.04);
    } else if (kind === 'win') {
        playTone(523.25, 0.12, 'triangle', 0.07, 0);
        playTone(659.25, 0.12, 'triangle', 0.07, 0.09);
        playTone(783.99, 0.14, 'triangle', 0.07, 0.18);
        playTone(1046.5, 0.25, 'triangle', 0.08, 0.28);
    } else if (kind === 'lose') {
        playTone(392, 0.14, 'sawtooth', 0.04, 0);
        playTone(349.23, 0.16, 'sawtooth', 0.04, 0.13);
        playTone(293.66, 0.26, 'sawtooth', 0.04, 0.27);
    }
}

soundToggleBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundToggleBtn.classList.toggle('muted', !soundEnabled);
    soundToggleBtn.innerHTML = soundEnabled
        ? '🔊 <span class="btn-label">Âm thanh</span>'
        : '🔇 <span class="btn-label">Tắt tiếng</span>';
    if (soundEnabled) playSoundEffect('select');
});

// ================= MODAL LUẬT CHƠI & PHÍM TẮT =================
function openRulesModal() {
    rulesModal.style.display = 'flex';
}

function closeRulesModal() {
    rulesModal.style.display = 'none';
}

openRulesNavBtn.addEventListener('click', openRulesModal);
openRulesSetupBtn.addEventListener('click', openRulesModal);
closeRulesBtn.addEventListener('click', closeRulesModal);
gotItRulesBtn.addEventListener('click', closeRulesModal);
rulesModal.addEventListener('click', (e) => {
    if (e.target === rulesModal) closeRulesModal();
});

window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (rulesModal.style.display === 'flex') {
            closeRulesModal();
            return;
        }
        if (gameScreen.style.display === 'flex' && selectedPileIndex !== -1) {
            selectedPileIndex = -1;
            selectedItemsCount = 0;
            renderPiles(false);
        }
        return;
    }

    if (gameScreen.style.display === 'flex' && rulesModal.style.display !== 'flex') {
        if (e.key === 'Enter' && selectedPileIndex !== -1 && !confirmBtn.disabled && winTimerId === null && !checkWin()) {
            e.preventDefault();
            executePlayerTake();
        } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
            if (!undoBtn.disabled && winTimerId === null && !checkWin()) {
                e.preventDefault();
                performUndo();
            }
        }
    }
});

// ================= LƯU / TẢI TRẠNG THÁI (EEL + LOCALSTORAGE FALLBACK) =================
async function safeLoadGame() {
    try {
        if (typeof eel !== 'undefined' && eel.load_game) {
            const data = await eel.load_game()();
            if (data && Array.isArray(data.piles) && data.piles.some(c => c > 0)) {
                return data;
            }
        }
    } catch (e) {
        console.warn('Không thể tải file save qua Eel:', e);
    }

    try {
        const raw = localStorage.getItem(LOCAL_SAVE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && Array.isArray(parsed.piles) && parsed.piles.some(c => c > 0)) {
                return parsed;
            }
        }
    } catch (e) {
        // Bỏ qua lỗi localStorage
    }
    return null;
}

function safeSaveGame(data) {
    try {
        if (data && Array.isArray(data.piles) && data.piles.some(c => c > 0)) {
            localStorage.setItem(LOCAL_SAVE_KEY, JSON.stringify(data));
        } else {
            localStorage.removeItem(LOCAL_SAVE_KEY);
        }
    } catch (e) {
        // Bỏ qua lỗi localStorage
    }

    try {
        if (typeof eel !== 'undefined' && eel.save_game) {
            eel.save_game(data)();
        }
    } catch (e) {
        console.warn('Không thể lưu file qua Eel:', e);
    }
}

window.onload = () => {
    refreshSetupPreview();
    setTimeout(async () => {
        const savedData = await safeLoadGame();
        if (savedData && savedData.piles && savedData.piles.some(c => c > 0)) {
            loadGameBtn.style.display = 'block';
        }
    }, 200);
};

// ================= THIẾT LẬP CẤU HÌNH & XEM TRƯỚC TRỰC TIẾP =================
function generatePilesArray(rawCount, style) {
    const result = [];
    let numPiles = parseInt(rawCount, 10);

    if (style === 'random') {
        if (!rawCount || isNaN(numPiles) || numPiles <= 0) {
            numPiles = Math.floor(Math.random() * 4) + 4; // 4..7 cột
            for (let i = 0; i < numPiles; i++) {
                result.push(Math.floor(Math.random() * 9) + 1);
            }
        } else {
            numPiles = Math.min(numPiles, 500);
            const maxVal = Math.max(6, Math.min(30, numPiles + 2));
            for (let i = 0; i < numPiles; i++) {
                result.push(Math.floor(Math.random() * maxVal) + 1);
            }
        }
        return result;
    }

    // Kiểu bậc thang mặc định
    if (!rawCount || isNaN(numPiles) || numPiles <= 0) {
        numPiles = Math.floor(Math.random() * 3) + 3; // 3..5 cột
        const firstPile = Math.floor(Math.random() * 3) + 1;
        for (let i = 0; i < numPiles; i++) {
            result.push(firstPile + i);
        }
    } else {
        numPiles = Math.min(numPiles, 500);
        for (let i = 0; i < numPiles; i++) {
            result.push(i + 1);
        }
    }
    return result;
}

function calcNimSum(arr) {
    let s = 0;
    for (let i = 0; i < arr.length; i++) {
        s ^= arr[i];
    }
    return s;
}

function refreshSetupPreview() {
    const rawCount = pileCountInput.value.trim();
    previewPiles = generatePilesArray(rawCount, genStyle);

    const count = previewPiles.length;
    const total = previewPiles.reduce((a, b) => a + b, 0);
    const maxVal = Math.max(...previewPiles, 1);
    const nimSum = calcNimSum(previewPiles);

    previewPilesCount.innerText = count;
    previewTotalItems.innerText = total.toLocaleString('vi-VN');
    previewNimSum.innerText = `${nimSum} (${nimSum === 0 ? 'S = 0' : 'S ≠ 0'})`;
    previewRenderMode.innerText = (count <= 35 && maxVal <= 35) ? 'Khối gạch 3D' : 'Thanh cột nhanh';

    setupPreviewBars.innerHTML = '';
    setupPreviewBars.style.gap = count > 80 ? '1px' : count > 30 ? '2px' : '6px';

    previewPiles.forEach((val) => {
        const bar = document.createElement('div');
        bar.className = 'preview-bar';
        bar.style.height = `${Math.max(6, (val / maxVal) * 100)}%`;

        if (count <= 16) {
            const lbl = document.createElement('span');
            lbl.className = 'preview-bar-label';
            lbl.innerText = val;
            bar.appendChild(lbl);
        }
        setupPreviewBars.appendChild(bar);
    });
}

modeCards.forEach(card => {
    card.addEventListener('click', () => {
        modeCards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        gameMode = card.dataset.mode;
        gameModeInput.value = gameMode;
        pvcOptionsBox.style.display = (gameMode === 'pvc') ? 'flex' : 'none';
        playSoundEffect('select');
    });
});

diffButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        diffButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        aiDifficulty = btn.dataset.diff;
        playSoundEffect('select');
    });
});

firstTurnButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        firstTurnButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        firstTurn = parseInt(btn.dataset.first, 10);
        playSoundEffect('select');
    });
});

genStyleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        genStyleButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        genStyle = btn.dataset.style;
        setupHint.innerText = (genStyle === 'random')
            ? '* Hệ thống tự sinh ngẫu nhiên số vật khác nhau cho từng cột.'
            : '* Nếu bỏ trống, hệ thống tự sinh ngẫu nhiên từ 3 đến 5 cột theo hình bậc thang.';
        refreshSetupPreview();
        playSoundEffect('select');
    });
});

presetChips.forEach(chip => {
    chip.addEventListener('click', () => {
        presetChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        pileCountInput.value = chip.dataset.count;
        refreshSetupPreview();
        playSoundEffect('select');
    });
});

pileCountInput.addEventListener('input', () => {
    presetChips.forEach(c => {
        c.classList.toggle('active', c.dataset.count === pileCountInput.value.trim());
    });
    refreshSetupPreview();
});

rerollPreviewBtn.addEventListener('click', () => {
    refreshSetupPreview();
    playSoundEffect('select');
});

// ================= CHUYỂN ĐỔI CHẾ ĐỘ XEM & TIỆN ÍCH HEADER =================
viewSkylineBtn.addEventListener('click', () => {
    if (viewMode === 'skyline') return;
    viewMode = 'skyline';
    viewSkylineBtn.classList.add('active');
    viewGridBtn.classList.remove('active');
    renderPiles(true);
});

viewGridBtn.addEventListener('click', () => {
    if (viewMode === 'grid') return;
    viewMode = 'grid';
    viewGridBtn.classList.add('active');
    viewSkylineBtn.classList.remove('active');
    hideTooltip();
    renderPiles(true);
});

toggleNimsumBtn.addEventListener('click', () => {
    showNimSumPanel = !showNimSumPanel;
    toggleNimsumBtn.classList.toggle('active', showNimSumPanel);
    nimsumPanel.style.display = showNimSumPanel ? 'flex' : 'none';
    updateNimSumPanel();
    playSoundEffect('select');
});

historyToggleBtn.addEventListener('click', () => {
    const isVisible = historyDrawer.style.display === 'flex';
    historyDrawer.style.display = isVisible ? 'none' : 'flex';
    historyToggleBtn.classList.toggle('active', !isVisible);
});

closeHistoryBtn.addEventListener('click', () => {
    historyDrawer.style.display = 'none';
    historyToggleBtn.classList.remove('active');
});

// ================= ĐỒNG HỒ VÁN ĐẤU =================
function formatTime(secs) {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

function startTimer() {
    stopTimer();
    timerStat.innerText = formatTime(elapsedSeconds);
    timerInterval = setInterval(() => {
        elapsedSeconds += 1;
        timerStat.innerText = formatTime(elapsedSeconds);
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function clearAiTimer() {
    if (aiTimerId) {
        clearTimeout(aiTimerId);
        aiTimerId = null;
    }
    isAiThinking = false;
    aiThinkingBanner.style.display = 'none';
}

function clearWinTimer() {
    if (winTimerId !== null) {
        clearTimeout(winTimerId);
        winTimerId = null;
    }
}

function syncSetupControlsFromState(countStr = null) {
    gameModeInput.value = gameMode;
    modeCards.forEach(c => c.classList.toggle('active', c.dataset.mode === gameMode));
    pvcOptionsBox.style.display = (gameMode === 'pvc') ? 'flex' : 'none';

    diffButtons.forEach(b => b.classList.toggle('active', b.dataset.diff === aiDifficulty));
    firstTurnButtons.forEach(b => b.classList.toggle('active', parseInt(b.dataset.first, 10) === firstTurn));
    genStyleButtons.forEach(b => b.classList.toggle('active', b.dataset.style === genStyle));

    setupHint.innerText = (genStyle === 'random')
        ? '* Hệ thống tự sinh ngẫu nhiên số vật khác nhau cho từng cột.'
        : '* Nếu bỏ trống, hệ thống tự sinh ngẫu nhiên từ 3 đến 5 cột theo hình bậc thang.';

    if (countStr !== null) {
        pileCountInput.value = countStr;
        presetChips.forEach(c => c.classList.toggle('active', c.dataset.count === countStr));
    }
}

// ================= LƯU TRẠNG THÁI HIỆN TẠI =================
function saveCurrentState() {
    const data = {
        gameMode: gameMode,
        aiDifficulty: aiDifficulty,
        firstTurn: firstTurn,
        genStyle: genStyle,
        piles: piles,
        initialPileCount: initialPileCount,
        currentPlayer: currentPlayer,
        turnCount: turnCount,
        elapsedSeconds: elapsedSeconds,
        moveHistory: moveHistory
    };
    safeSaveGame(data);
}

// BẤM: CHƠI TIẾP VÁN ĐANG DỞ
loadGameBtn.addEventListener('click', async () => {
    const savedData = await safeLoadGame();
    if (savedData && savedData.piles) {
        clearWinTimer();
        clearAiTimer();
        stopConfetti();
        gameMode = savedData.gameMode || 'pvc';
        aiDifficulty = savedData.aiDifficulty || 'hard';
        firstTurn = savedData.firstTurn || 1;
        genStyle = savedData.genStyle || 'staircase';
        piles = savedData.piles.slice();
        initialPileCount = savedData.initialPileCount || piles.length;
        lastSetupCount = savedData.initialPileCount ? String(savedData.initialPileCount) : String(savedData.piles.length);
        currentPlayer = savedData.currentPlayer || 1;
        turnCount = savedData.turnCount || 0;
        elapsedSeconds = savedData.elapsedSeconds || 0;
        moveHistory = Array.isArray(savedData.moveHistory) ? savedData.moveHistory : [];
        undoStack = [];
        initialMaxPile = Math.max(...piles, 1);
        lastModifiedPile = -1;
        confirmBtn.disabled = false;

        syncSetupControlsFromState(lastSetupCount);
        enterGameScreen('Đã khôi phục ván chơi trước đó.');
        if (gameMode === 'pvc' && currentPlayer === 2) {
            scheduleAiMove();
        }
    }
});

// ================= KHỞI TẠO VÁN MỚI =================
function getDiffLabel(diff) {
    if (diff === 'easy') return 'Dễ';
    if (diff === 'medium') return 'Trung bình';
    return 'Khó (Nim-Sum)';
}

function startNewGame(customCountStr, usePreview = false) {
    clearWinTimer();
    clearAiTimer();
    stopConfetti();

    gameMode = gameModeInput.value;
    const rawCount = (customCountStr !== undefined) ? customCountStr : pileCountInput.value.trim();
    lastSetupCount = rawCount;

    if (usePreview && previewPiles.length > 0) {
        piles = previewPiles.slice();
    } else {
        piles = generatePilesArray(rawCount, genStyle);
    }

    initialPileCount = piles.length;
    initialMaxPile = Math.max(...piles, 1);
    currentPlayer = (gameMode === 'pvc') ? firstTurn : 1;
    lastModifiedPile = -1;
    turnCount = 0;
    elapsedSeconds = 0;
    moveHistory = [];
    undoStack = [];
    confirmBtn.disabled = false;

    enterGameScreen(`Bắt đầu ván mới (${piles.length} cột). Click chọn, Double-click để lấy ngay!`);
    saveCurrentState();

    if (gameMode === 'pvc' && currentPlayer === 2) {
        scheduleAiMove();
    }
}

startGameBtn.addEventListener('click', () => startNewGame(undefined, true));

playAgainBtn.addEventListener('click', () => {
    winnerScreen.style.display = 'none';
    startNewGame(lastSetupCount, false);
});

function enterGameScreen(initialMessage) {
    displayMode.innerText = (gameMode === 'pvp')
        ? 'Người vs Người'
        : `Người vs Máy (${getDiffLabel(aiDifficulty)})`;
    navModeInfo.style.display = 'flex';
    aiDiffTag.style.display = (gameMode === 'pvc') ? 'inline-block' : 'none';
    aiDiffTag.innerText = `AI: ${getDiffLabel(aiDifficulty)}`;

    setupScreen.style.display = 'none';
    winnerScreen.style.display = 'none';
    gameScreen.style.display = 'flex';

    lastActionMsg.innerText = initialMessage || 'Click chọn vật, nhấp đúp (Double-click) để lấy ngay!';
    selectedPileIndex = -1;
    selectedItemsCount = 0;

    renderHistoryList();
    renderPiles();
    updateUI();
    startTimer();
}

resetBtn.addEventListener('click', () => {
    clearWinTimer();
    clearAiTimer();
    stopTimer();
    if (!checkWin()) {
        saveCurrentState();
        loadGameBtn.style.display = 'block';
    } else {
        safeSaveGame({});
        loadGameBtn.style.display = 'none';
    }
    hideTooltip();
    navModeInfo.style.display = 'none';
    gameScreen.style.display = 'none';
    setupScreen.style.display = 'flex';
    refreshSetupPreview();
});

// ================= CẬP NHẬT BIẾN CSS RESPONSIVE THEO SỐ CỘT =================
function updateDynamicBoardStyles(activeCount, maxCurrentItems) {
    const root = document.documentElement;
    if (activeCount <= 10) {
        root.style.setProperty('--pile-gap', '12px');
        root.style.setProperty('--pile-radius', '6px');
    } else if (activeCount <= 25) {
        root.style.setProperty('--pile-gap', '6px');
        root.style.setProperty('--pile-radius', '5px');
    } else if (activeCount <= 60) {
        root.style.setProperty('--pile-gap', '3px');
        root.style.setProperty('--pile-radius', '3px');
    } else if (activeCount <= 120) {
        root.style.setProperty('--pile-gap', '2px');
        root.style.setProperty('--pile-radius', '2px');
    } else {
        root.style.setProperty('--pile-gap', '1px');
        root.style.setProperty('--pile-radius', '1.5px');
    }

    if (maxCurrentItems <= 12) {
        root.style.setProperty('--item-gap', '4px');
    } else if (maxCurrentItems <= 25) {
        root.style.setProperty('--item-gap', '2.5px');
    } else {
        root.style.setProperty('--item-gap', '1.5px');
    }
}

// ================= XỬ LÝ CLICK & DOUBLE-CLICK THÔNG MINH TRÊN CỘT =================
function handleUserClickOnPile(pileIndex, clickedTakeCount) {
    if (isAiThinking || winTimerId !== null || checkWin() || (gameMode === 'pvc' && currentPlayer === 2)) return;

    const now = Date.now();
    if (
        selectedPileIndex === pileIndex &&
        selectedItemsCount > 0 &&
        clickedTakeCount <= selectedItemsCount &&
        now - pendingDblClickState.timestamp > 350
    ) {
        pendingDblClickState = {
            pileIndex: pileIndex,
            count: selectedItemsCount,
            timestamp: now
        };
    } else if (now - pendingDblClickState.timestamp > 350) {
        pendingDblClickState = {
            pileIndex: pileIndex,
            count: clickedTakeCount,
            timestamp: now
        };
    }

    selectPileAndCount(pileIndex, clickedTakeCount);
    playSoundEffect('select');
}

function handleUserDblClickOnPile(pileIndex, fallbackTakeCount) {
    if (isAiThinking || winTimerId !== null || checkWin() || (gameMode === 'pvc' && currentPlayer === 2)) return;

    const now = Date.now();
    let finalTake = fallbackTakeCount;
    if (
        pendingDblClickState.pileIndex === pileIndex &&
        pendingDblClickState.count > 0 &&
        now - pendingDblClickState.timestamp <= 500
    ) {
        finalTake = pendingDblClickState.count;
    } else if (selectedPileIndex === pileIndex && selectedItemsCount > 0) {
        finalTake = selectedItemsCount;
    }

    selectPileAndCount(pileIndex, finalTake);
    executePlayerTake();
}

// ================= VẼ CÁC CỘT NIM (CĂN ĐỀU TUYỆT ĐỐI 100%) =================
function renderPiles(keepSelection = false) {
    pilesContainer.innerHTML = '';
    if (!keepSelection || selectedPileIndex === -1 || piles[selectedPileIndex] === 0) {
        selectedPileIndex = -1;
        selectedItemsCount = 0;
    } else {
        selectedItemsCount = Math.min(selectedItemsCount, piles[selectedPileIndex]);
    }

    const activePiles = piles.filter(c => c > 0);
    const activeCount = activePiles.length;
    const maxCurrentItems = Math.max(...activePiles, 1);

    updateDynamicBoardStyles(activeCount, maxCurrentItems);
    pilesContainer.classList.toggle('grid-mode', viewMode === 'grid');
    const plinth = document.querySelector('.board-plinth');
    if (plinth) plinth.style.display = (viewMode === 'grid') ? 'none' : 'block';

    // Chế độ Lưới Chi Tiết (Grid Mode)
    if (viewMode === 'grid') {
        piles.forEach((count, pileIndex) => {
            if (count === 0) return;

            const card = document.createElement('div');
            card.className = 'pile-card';
            card.dataset.pile = pileIndex;
            if (pileIndex === selectedPileIndex) card.classList.add('active-pile');
            if (pileIndex === lastModifiedPile) card.classList.add('ai-last-pile');

            const pct = Math.max(6, Math.round((count / maxCurrentItems) * 100));
            const isSelected = (pileIndex === selectedPileIndex);
            const displayCount = isSelected ? `-${selectedItemsCount} / ${count}` : `${count} vật`;

            card.innerHTML = `
                <div class="pile-card-header">
                    <span>Cột #${pileIndex + 1}</span>
                </div>
                <div class="pile-card-count">${displayCount}</div>
                <div class="pile-card-progress">
                    <div class="pile-card-progress-fill" style="width: ${pct}%"></div>
                </div>
            `;

            card.addEventListener('click', () => {
                if (isAiThinking || winTimerId !== null || checkWin() || (gameMode === 'pvc' && currentPlayer === 2)) return;
                if (selectedPileIndex !== pileIndex) {
                    selectPileAndCount(pileIndex, count);
                    playSoundEffect('select');
                }
            });

            card.addEventListener('dblclick', (e) => {
                e.stopPropagation();
                if (isAiThinking || winTimerId !== null || checkWin() || (gameMode === 'pvc' && currentPlayer === 2)) return;
                if (selectedPileIndex !== pileIndex || selectedItemsCount <= 0) {
                    selectPileAndCount(pileIndex, count);
                }
                executePlayerTake();
            });

            pilesContainer.appendChild(card);
        });

        updateSelectionPanel();
        return;
    }

    // Chế độ Biểu Đồ Cột (Skyline Mode)
    const useDiscreteBlocks = (activeCount <= 35 && maxCurrentItems <= 35);
    const showTopBadges = (activeCount <= 35);
    const showBottomIndex = (activeCount <= 22);

    piles.forEach((count, pileIndex) => {
        if (count === 0) return;

        const pileDiv = document.createElement('div');
        pileDiv.className = 'pile';
        pileDiv.dataset.pile = pileIndex;
        if (pileIndex === selectedPileIndex) pileDiv.classList.add('active-pile');
        if (pileIndex === lastModifiedPile) pileDiv.classList.add('ai-last-pile');

        if (useDiscreteBlocks) {
            const itemsDiv = document.createElement('div');
            itemsDiv.className = 'items';

            const emptySlots = maxCurrentItems - count;
            for (let s = 0; s < emptySlots; s++) {
                const spacer = document.createElement('div');
                spacer.className = 'item-spacer';
                itemsDiv.appendChild(spacer);
            }

            for (let i = 0; i < count; i++) {
                const itemDiv = document.createElement('div');
                itemDiv.className = 'item';
                if (pileIndex === selectedPileIndex && i < selectedItemsCount) {
                    itemDiv.classList.add('selected');
                }
                itemDiv.dataset.pile = pileIndex;
                itemDiv.dataset.item = i;

                if (i === 0 && showTopBadges) {
                    const badge = document.createElement('div');
                    badge.className = 'pile-top-badge';
                    badge.innerText = (pileIndex === selectedPileIndex && selectedItemsCount > 0)
                        ? `-${selectedItemsCount}`
                        : count;
                    itemDiv.appendChild(badge);
                }

                itemDiv.addEventListener('mouseenter', (e) => {
                    if (isAiThinking || winTimerId !== null || checkWin() || (gameMode === 'pvc' && currentPlayer === 2)) return;
                    previewItemsInPile(pileIndex, i + 1);
                    showTooltip(e, pileIndex, count, i + 1);
                });

                itemDiv.addEventListener('mousemove', (e) => {
                    if (isAiThinking || winTimerId !== null || checkWin() || (gameMode === 'pvc' && currentPlayer === 2)) return;
                    showTooltip(e, pileIndex, count, i + 1);
                });

                itemDiv.addEventListener('click', (e) => {
                    e.stopPropagation();
                    handleUserClickOnPile(pileIndex, i + 1);
                });

                itemDiv.addEventListener('dblclick', (e) => {
                    e.stopPropagation();
                    handleUserDblClickOnPile(pileIndex, i + 1);
                });

                itemsDiv.appendChild(itemDiv);
            }

            pileDiv.appendChild(itemsDiv);

            pileDiv.addEventListener('click', () => {
                handleUserClickOnPile(pileIndex, 1);
            });

            pileDiv.addEventListener('dblclick', () => {
                handleUserDblClickOnPile(pileIndex, 1);
            });

            pileDiv.addEventListener('mouseleave', () => {
                clearPreviewInPile(pileIndex);
                hideTooltip();
            });
        } else {
            const heightPercent = (count / maxCurrentItems) * 100;
            const barDiv = document.createElement('div');
            barDiv.className = 'pile-bar';
            barDiv.style.setProperty('--bar-height', `${heightPercent}%`);

            if (showTopBadges) {
                const badge = document.createElement('div');
                badge.className = 'pile-top-badge';
                badge.innerText = (pileIndex === selectedPileIndex && selectedItemsCount > 0)
                    ? `-${selectedItemsCount}`
                    : count;
                barDiv.appendChild(badge);
            }

            const barInner = document.createElement('div');
            barInner.className = 'pile-bar-inner';

            const selectedFill = document.createElement('div');
            selectedFill.className = 'pile-bar-selected';
            const selPct = (pileIndex === selectedPileIndex) ? (selectedItemsCount / count) * 100 : 0;
            selectedFill.style.setProperty('--selected-pct', `${selPct}%`);

            const previewFill = document.createElement('div');
            previewFill.className = 'pile-bar-preview';

            barInner.appendChild(selectedFill);
            barInner.appendChild(previewFill);
            barDiv.appendChild(barInner);
            pileDiv.appendChild(barDiv);

            const calcHoverTakeCount = (clientY) => {
                const rect = barDiv.getBoundingClientRect();
                if (clientY <= rect.top) return 1;
                const relY = Math.min(Math.max(0, clientY - rect.top), rect.height);
                const ratio = rect.height > 0 ? (relY / rect.height) : 1;
                return Math.min(count, Math.max(1, Math.ceil(ratio * count)));
            };

            pileDiv.addEventListener('mousemove', (e) => {
                if (isAiThinking || winTimerId !== null || checkWin() || (gameMode === 'pvc' && currentPlayer === 2)) return;
                const hoverTake = calcHoverTakeCount(e.clientY);
                previewFill.style.setProperty('--preview-pct', `${(hoverTake / count) * 100}%`);
                showTooltip(e, pileIndex, count, hoverTake);
            });

            pileDiv.addEventListener('mouseleave', () => {
                previewFill.style.setProperty('--preview-pct', '0%');
                hideTooltip();
            });

            pileDiv.addEventListener('click', (e) => {
                const takeCount = calcHoverTakeCount(e.clientY);
                handleUserClickOnPile(pileIndex, takeCount);
            });

            pileDiv.addEventListener('dblclick', (e) => {
                const takeCount = calcHoverTakeCount(e.clientY);
                handleUserDblClickOnPile(pileIndex, takeCount);
            });
        }

        if (showBottomIndex) {
            const idxLabel = document.createElement('span');
            idxLabel.className = 'pile-index-label';
            idxLabel.innerText = `#${pileIndex + 1}`;
            pileDiv.appendChild(idxLabel);
        }

        pilesContainer.appendChild(pileDiv);
    });

    updateSelectionPanel();
}

function previewItemsInPile(pileIndex, takeCount) {
    const items = pilesContainer.querySelectorAll(`.item[data-pile="${pileIndex}"]`);
    items.forEach((el, idx) => {
        el.classList.toggle('preview-select', idx < takeCount);
    });
}

function clearPreviewInPile(pileIndex) {
    const items = pilesContainer.querySelectorAll(`.item[data-pile="${pileIndex}"]`);
    items.forEach(el => el.classList.remove('preview-select'));
}

function showTooltip(e, pileIndex, totalInPile, hoverTake) {
    boardTooltip.style.display = 'block';
    const selectedText = (selectedPileIndex === pileIndex && selectedItemsCount > 0)
        ? ` • Đang chọn: ${selectedItemsCount} (Double-click để lấy)`
        : ` • Click chọn: ${hoverTake}`;
    boardTooltip.innerText = `Cột #${pileIndex + 1} (${totalInPile} vật${selectedText})`;

    const wrapperRect = pilesContainer.parentElement.getBoundingClientRect();
    let left = e.clientX - wrapperRect.left;
    let top = e.clientY - wrapperRect.top - 8;

    left = Math.max(115, Math.min(wrapperRect.width - 115, left));
    top = Math.max(32, top);

    boardTooltip.style.left = `${left}px`;
    boardTooltip.style.top = `${top}px`;
}

function hideTooltip() {
    boardTooltip.style.display = 'none';
}

// ================= CHỌN CỘT & TINH CHỈNH SỐ LƯỢNG =================
function selectPileAndCount(pileIndex, takeCount) {
    const maxAvailable = piles[pileIndex] || 0;
    if (maxAvailable <= 0) return;

    selectedPileIndex = pileIndex;
    selectedItemsCount = Math.min(maxAvailable, Math.max(1, takeCount));

    if (viewMode === 'grid') {
        renderPiles(true);
        return;
    }

    pilesContainer.querySelectorAll('.pile').forEach(pileEl => {
        const pIdx = parseInt(pileEl.dataset.pile, 10);
        const isCurrent = (pIdx === selectedPileIndex);
        pileEl.classList.toggle('active-pile', isCurrent);

        const badge = pileEl.querySelector('.pile-top-badge');
        if (badge) {
            badge.innerText = isCurrent ? `-${selectedItemsCount}` : piles[pIdx];
        }

        const barSelected = pileEl.querySelector('.pile-bar-selected');
        if (barSelected) {
            const pct = isCurrent ? (selectedItemsCount / piles[pIdx]) * 100 : 0;
            barSelected.style.setProperty('--selected-pct', `${pct}%`);
        }
    });

    pilesContainer.querySelectorAll('.item').forEach(itemEl => {
        const pIdx = parseInt(itemEl.dataset.pile, 10);
        const iIdx = parseInt(itemEl.dataset.item, 10);
        itemEl.classList.toggle('selected', pIdx === selectedPileIndex && iIdx < selectedItemsCount);
    });

    updateSelectionPanel();
}

function updateSelectionPanel() {
    if (selectedPileIndex === -1 || selectedItemsCount <= 0 || !piles[selectedPileIndex]) {
        selectionInfo.innerHTML = `Chưa chọn cột nào <span class="sub-hint">(Click 1 lần để chọn số lượng, <strong>Double-click</strong> để lấy vật ngay)</span>`;
        selectionAdjuster.style.display = 'none';
        return;
    }

    const totalInPile = piles[selectedPileIndex];
    selectionInfo.innerHTML = `Đang chọn <strong>Cột #${selectedPileIndex + 1}</strong>: lấy <strong style="color: var(--danger);">${selectedItemsCount}</strong> / ${totalInPile} vật`;
    selectionAdjuster.style.display = 'flex';

    qtySlider.max = totalInPile;
    qtySlider.value = selectedItemsCount;

    qtyNumberInput.max = totalInPile;
    qtyNumberInput.value = selectedItemsCount;
}

decQtyBtn.addEventListener('click', () => {
    if (selectedPileIndex === -1) return;
    selectPileAndCount(selectedPileIndex, selectedItemsCount - 1);
    playSoundEffect('select');
});

incQtyBtn.addEventListener('click', () => {
    if (selectedPileIndex === -1) return;
    selectPileAndCount(selectedPileIndex, selectedItemsCount + 1);
    playSoundEffect('select');
});

qtySlider.addEventListener('input', () => {
    if (selectedPileIndex === -1) return;
    selectPileAndCount(selectedPileIndex, parseInt(qtySlider.value, 10));
});

qtyNumberInput.addEventListener('change', () => {
    if (selectedPileIndex === -1) return;
    const val = parseInt(qtyNumberInput.value, 10);
    selectPileAndCount(selectedPileIndex, isNaN(val) ? 1 : val);
});

maxQtyBtn.addEventListener('click', () => {
    if (selectedPileIndex === -1) return;
    selectPileAndCount(selectedPileIndex, piles[selectedPileIndex]);
    playSoundEffect('select');
});

// ================= UNDO & LỊCH SỬ NƯỚC ĐI =================
function pushUndoSnapshot() {
    undoStack.push({
        piles: piles.slice(),
        currentPlayer: currentPlayer,
        turnCount: turnCount,
        lastModifiedPile: lastModifiedPile,
        lastActionText: lastActionMsg.innerText,
        moveHistory: moveHistory.map(m => ({ ...m }))
    });
    if (undoStack.length > 60) {
        undoStack.shift();
    }
    updateUndoButtonState();
}

function updateUndoButtonState() {
    undoBtn.disabled = (undoStack.length === 0 || isAiThinking || winTimerId !== null || checkWin());
}

function performUndo() {
    if (undoStack.length === 0 || isAiThinking || winTimerId !== null || checkWin()) return;
    const prev = undoStack.pop();
    piles = prev.piles;
    currentPlayer = prev.currentPlayer;
    turnCount = prev.turnCount;
    lastModifiedPile = prev.lastModifiedPile;
    lastActionMsg.innerText = '↩ Đã hoàn tác nước đi trước đó.';
    moveHistory = prev.moveHistory;

    selectedPileIndex = -1;
    selectedItemsCount = 0;
    confirmBtn.disabled = false;

    playSoundEffect('undo');
    renderHistoryList();
    renderPiles();
    updateUI();
    saveCurrentState();
}

undoBtn.addEventListener('click', performUndo);

function recordMove(actor, isAi, pileIdx, taken, remainingInPile) {
    moveHistory.unshift({
        turn: turnCount,
        actor: actor,
        isAi: isAi,
        pile: pileIdx + 1,
        taken: taken,
        remaining: remainingInPile,
        time: formatTime(elapsedSeconds)
    });
    renderHistoryList();
}

function renderHistoryList() {
    if (!moveHistory.length) {
        historyList.innerHTML = '<div class="history-empty">Chưa có nước đi nào được thực hiện.</div>';
        return;
    }

    historyList.innerHTML = moveHistory.slice(0, 60).map(item => `
        <div class="history-item ${item.isAi ? 'ai' : ''}">
            <div class="history-item-top">
                <span>Lượt ${item.turn}: ${item.actor}</span>
                <span>${item.time}</span>
            </div>
            <div class="history-item-meta">
                Lấy <strong>${item.taken}</strong> vật ở Cột #${item.pile} (còn ${item.remaining})
            </div>
        </div>
    `).join('');
}

// ================= THỰC HIỆN NƯỚC ĐI CỦA NGƯỜI CHƠI =================
function executePlayerTake() {
    if (isAiThinking || winTimerId !== null || checkWin() || (gameMode === 'pvc' && currentPlayer === 2)) return;

    if (selectedPileIndex === -1 || selectedItemsCount === 0) {
        alert('Vui lòng click vào một cột để chọn ít nhất 1 vật!');
        return;
    }

    pushUndoSnapshot();

    const takenPile = selectedPileIndex;
    const takenCount = selectedItemsCount;
    piles[takenPile] -= takenCount;
    turnCount += 1;
    lastModifiedPile = takenPile;
    pendingDblClickState = { pileIndex: -1, count: 0, timestamp: 0 };
    hideTooltip();

    const actorName = (gameMode === 'pvc') ? 'Bạn' : `Người chơi ${currentPlayer}`;
    lastActionMsg.innerText = `${actorName} vừa lấy ${takenCount} vật ở Cột #${takenPile + 1}.`;
    recordMove(actorName, false, takenPile, takenCount, piles[takenPile]);
    playSoundEffect('take');

    if (checkWin()) {
        renderPiles();
        updateUI();
        announceWinner();
        return;
    }

    currentPlayer = (currentPlayer === 1) ? 2 : 1;
    renderPiles();
    updateUI();
    saveCurrentState();

    if (gameMode === 'pvc' && currentPlayer === 2) {
        scheduleAiMove();
    }
}

confirmBtn.addEventListener('click', executePlayerTake);

// ================= THUẬT TOÁN MÁY TÍNH ĐI (3 ĐỘ KHÓ + NIM-SUM XOR) =================
function scheduleAiMove() {
    clearAiTimer();
    isAiThinking = true;
    confirmBtn.disabled = true;
    aiThinkingBanner.style.display = 'flex';
    updateUndoButtonState();

    aiTimerId = setTimeout(() => {
        aiTimerId = null;
        isAiThinking = false;
        aiThinkingBanner.style.display = 'none';
        computerMove();
    }, 620);
}

function findOptimalNimMove() {
    const nimSum = calcNimSum(piles);
    if (nimSum !== 0) {
        for (let i = 0; i < piles.length; i++) {
            const target = piles[i] ^ nimSum;
            if (target < piles[i]) {
                return { pile: i, remove: piles[i] - target };
            }
        }
    }
    for (let i = 0; i < piles.length; i++) {
        if (piles[i] > 0) {
            return { pile: i, remove: 1 };
        }
    }
    return null;
}

function findRandomMove() {
    const nonEmpty = [];
    for (let i = 0; i < piles.length; i++) {
        if (piles[i] > 0) nonEmpty.push(i);
    }
    if (!nonEmpty.length) return null;
    const chosen = nonEmpty[Math.floor(Math.random() * nonEmpty.length)];
    const remove = Math.floor(Math.random() * piles[chosen]) + 1;
    return { pile: chosen, remove: remove };
}

function computerMove() {
    let move = null;
    if (aiDifficulty === 'easy') {
        move = (Math.random() < 0.2) ? findOptimalNimMove() : findRandomMove();
    } else if (aiDifficulty === 'medium') {
        move = (Math.random() < 0.55) ? findOptimalNimMove() : findRandomMove();
    } else {
        move = findOptimalNimMove();
    }

    let chosenPile = -1;
    let removedCount = 0;

    if (move) {
        chosenPile = move.pile;
        removedCount = move.remove;
        piles[chosenPile] -= removedCount;
        turnCount += 1;
        lastModifiedPile = chosenPile;
        lastActionMsg.innerText = `🤖 Máy tính vừa lấy ${removedCount} vật ở Cột #${chosenPile + 1}.`;
        recordMove('Máy tính', true, chosenPile, removedCount, piles[chosenPile]);
        playSoundEffect('ai');
    }

    if (checkWin()) {
        renderPiles();
        updateUI();
        announceWinner();
        return;
    }

    currentPlayer = 1;
    renderPiles();
    updateUI();
    confirmBtn.disabled = false;
    saveCurrentState();
}

function checkWin() {
    return piles.every(count => count === 0);
}

// ================= PHÂN TÍCH NIM-SUM TRỰC QUAN =================
function updateNimSumPanel() {
    if (!showNimSumPanel) return;

    const s = calcNimSum(piles);
    const binStr = s.toString(2).padStart(3, '0');
    nimsumValueChip.innerText = `S = ${s} (${binStr}₂)`;

    if (s !== 0) {
        nimsumStatusBadge.className = 'nimsum-status-badge win';
        nimsumStatusBadge.innerText = '⚡ Thế Thắng (S ≠ 0)';
        let hint = '';
        for (let i = 0; i < piles.length; i++) {
            const target = piles[i] ^ s;
            if (target < piles[i]) {
                hint = `Gợi ý tối ưu: Lấy ${piles[i] - target} vật ở Cột #${i + 1} (còn ${target}) để đưa S về 0.`;
                break;
            }
        }
        nimsumHintText.innerText = hint;
    } else {
        nimsumStatusBadge.className = 'nimsum-status-badge lose';
        nimsumStatusBadge.innerText = '🛡️ Thế Cân Bằng (S = 0)';
        nimsumHintText.innerText = 'Tổng XOR hiện bằng 0: mọi nước đi hợp lệ đều sẽ đưa S về khác 0.';
    }
}

// ================= CẬP NHẬT GIAO DIỆN TRẠNG THÁI =================
function updateUI() {
    if (gameMode === 'pvc') {
        currentTurnSpan.innerText = (currentPlayer === 1) ? 'BẠN' : 'MÁY TÍNH';
    } else {
        currentTurnSpan.innerText = (currentPlayer === 1) ? 'Người chơi 1' : 'Người chơi 2';
    }

    const activeColor = (currentPlayer === 1) ? '#0f52ba' : '#f43f5e';
    currentTurnSpan.style.color = activeColor;
    turnDot.style.backgroundColor = activeColor;
    turnDot.style.boxShadow = (currentPlayer === 1)
        ? '0 0 0 4px rgba(15, 82, 186, 0.18)'
        : '0 0 0 4px rgba(244, 63, 94, 0.22)';

    const remainingPiles = piles.filter(c => c > 0).length;
    const totalItems = piles.reduce((sum, c) => sum + c, 0);
    remainingPilesStat.innerText = `${remainingPiles} / ${piles.length}`;
    totalItemsStat.innerText = totalItems.toLocaleString('vi-VN');
    turnCountStat.innerText = turnCount;

    updateUndoButtonState();
    updateNimSumPanel();
}

// ================= HIỆU ỨNG CONFETTI KHI THẮNG =================
let confettiAnimId = null;

function startConfetti() {
    stopConfetti();
    const ctx = confettiCanvas.getContext('2d');
    if (!ctx) return;

    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;

    const palette = ['#0f52ba', '#2563eb', '#38bdf8', '#ffeb3b', '#10b981', '#f43f5e'];
    const particles = Array.from({ length: 85 }, () => ({
        x: Math.random() * confettiCanvas.width,
        y: Math.random() * -confettiCanvas.height,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 8,
        vy: 2 + Math.random() * 3.2,
        vx: (Math.random() - 0.5) * 2.2,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.14,
        color: palette[Math.floor(Math.random() * palette.length)]
    }));

    function frame() {
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.rot += p.vRot;
            if (p.y > confettiCanvas.height + 20) {
                p.y = -15;
                p.x = Math.random() * confettiCanvas.width;
            }
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            ctx.restore();
        });
        confettiAnimId = requestAnimationFrame(frame);
    }
    frame();
}

function stopConfetti() {
    if (confettiAnimId) {
        cancelAnimationFrame(confettiAnimId);
        confettiAnimId = null;
    }
    const ctx = confettiCanvas.getContext('2d');
    if (ctx) {
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
}

function announceWinner() {
    clearWinTimer();
    clearAiTimer();
    stopTimer();
    confirmBtn.disabled = true;
    undoBtn.disabled = true;

    winTimerId = setTimeout(() => {
        winTimerId = null;
        let winnerText = '';
        let humanWon = true;
        if (gameMode === 'pvc') {
            if (currentPlayer === 2) {
                humanWon = false;
                winnerIcon.innerText = '🤖';
                winnerText = 'THUA RỒI! Máy tính đã giành chiến thắng!';
                winnerName.style.color = '#f43f5e';
                winnerDetail.innerText = 'Máy tính đã lấy vật cuối cùng để kết thúc ván đấu.';
            } else {
                winnerIcon.innerText = '🏆';
                winnerText = 'CHÚC MỪNG! Bạn đã đánh bại Máy tính!';
                winnerName.style.color = '#10b981';
                winnerDetail.innerText = 'Nước đi chuẩn xác! Bạn đã lấy được vật cuối cùng trên bàn chơi.';
            }
        } else {
            winnerIcon.innerText = '🎉';
            winnerText = `CHÚC MỪNG! Người chơi ${currentPlayer} đã chiến thắng!`;
            winnerName.style.color = '#0f52ba';
            winnerDetail.innerText = `Người chơi ${currentPlayer} đã lấy những vật cuối cùng trong tổng số ${piles.length} cột.`;
        }

        winnerName.innerText = winnerText;
        winStatTurns.innerText = turnCount;
        winStatTime.innerText = formatTime(elapsedSeconds);
        winStatPiles.innerText = `${initialPileCount} cột`;
        winStatMode.innerText = (gameMode === 'pvc') ? `PvC (${getDiffLabel(aiDifficulty)})` : 'PvP (2 Người)';

        gameScreen.style.display = 'none';
        navModeInfo.style.display = 'none';
        winnerScreen.style.display = 'flex';

        if (humanWon) {
            playSoundEffect('win');
            startConfetti();
        } else {
            playSoundEffect('lose');
        }

        safeSaveGame({});
        confirmBtn.disabled = false;
        loadGameBtn.style.display = 'none';
    }, 380);
}

backHomeBtn.addEventListener('click', () => {
    stopConfetti();
    winnerScreen.style.display = 'none';
    setupScreen.style.display = 'flex';
    refreshSetupPreview();
});
