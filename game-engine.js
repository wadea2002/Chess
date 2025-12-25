/* ============================================
   game-engine.js — Ultra Premium Neon Edition
   ============================================ */

let board = [];
let selectedCell = null;
let currentTurn = "white";

/* القطع */
const pieces = {
    r: "♜", n: "♞", b: "♝", q: "♛", k: "♚", p: "♟",
    R: "♖", N: "♘", B: "♗", Q: "♕", K: "♔", P: "♙"
};

/* ============================================
   إنشاء اللوحة
   ============================================ */
function loadDefaultPosition() {
    board = [
        ["r","n","b","q","k","b","n","r"],
        ["p","p","p","p","p","p","p","p"],
        ["","","","","","","",""],
        ["","","","","","","",""],
        ["","","","","","","",""],
        ["","","","","","","",""],
        ["P","P","P","P","P","P","P","P"],
        ["R","N","B","Q","K","B","N","R"]
    ];

    renderBoard();
}

/* ============================================
   رسم اللوحة
   ============================================ */
function renderBoard() {
    const boardDiv = document.getElementById("chess-board");
    boardDiv.innerHTML = "";

    for (let r = 0; r < 8; r++) {
        const rowDiv = document.createElement("div");
        rowDiv.className = "row";

        for (let c = 0; c < 8; c++) {
            const cell = document.createElement("div");
            cell.className = "cell " + ((r + c) % 2 === 0 ? "light" : "dark");
            cell.dataset.r = r;
            cell.dataset.c = c;

            const piece = board[r][c];
            if (piece) {
                const span = document.createElement("span");
                span.className = "piece drop-in";
                span.textContent = pieces[piece];
                cell.appendChild(span);
            }

            cell.onclick = () => onCellClick(r, c);
            rowDiv.appendChild(cell);
        }

        boardDiv.appendChild(rowDiv);
    }
}

/* ============================================
   عند الضغط على خلية
   ============================================ */
function onCellClick(r, c) {
    const piece = board[r][c];

    // إذا لم يتم اختيار خلية بعد
    if (!selectedCell) {
        if (piece) {
            selectedCell = { r, c };
            highlightCell(r, c);
        }
        return;
    }

    // محاولة نقل القطعة
    const from = selectedCell;
    const to = { r, c };

    if (!isLegalMove(from, to)) {
        invalidMoveEffect(from.r, from.c);
        selectedCell = null;
        renderBoard();
        return;
    }

    movePiece(from, to);
    selectedCell = null;
    renderBoard();
}

/* ============================================
   التحقق من قانونية الحركة (مبسّط)
   ============================================ */
function isLegalMove(from, to) {
    // منع النقل لنفس الخانة
    if (from.r === to.r && from.c === to.c) return false;

    // منع أكل قطعة من نفس اللون
    const p1 = board[from.r][from.c];
    const p2 = board[to.r][to.c];
    if (p1 && p2 && isWhite(p1) === isWhite(p2)) return false;

    return true;
}

function isWhite(p) {
    return p === p.toUpperCase();
}

/* ============================================
   تنفيذ الحركة
   ============================================ */
function movePiece(from, to) {
    const movingPiece = board[from.r][from.c];
    const targetPiece = board[to.r][to.c];

    // إذا كان هناك قطعة سيتم أكلها
    if (targetPiece) {
        captureEffect(to.r, to.c);
    }

    board[to.r][to.c] = movingPiece;
    board[from.r][from.c] = "";

    moveEffect(to.r, to.c);

    // Check detection (مبسّط)
    if (movingPiece.toLowerCase() === "q" || movingPiece.toLowerCase() === "r") {
        checkEffect();
    }
}

/* ============================================
   تأثيرات الحركة
   ============================================ */
function highlightCell(r, c) {
    const cell = getCell(r, c);
    if (cell) cell.classList.add("selected", "select-pulse");
}

function moveEffect(r, c) {
    const cell = getCell(r, c);
    if (cell) cell.classList.add("move-flash", "piece-move");
}

function captureEffect(r, c) {
    const cell = getCell(r, c);
    if (cell) cell.classList.add("piece-capture");
}

function invalidMoveEffect(r, c) {
    const cell = getCell(r, c);
    if (cell) cell.classList.add("invalid-move");
}

function checkEffect() {
    const kingPos = findKingUnderThreat();
    if (!kingPos) return;

    const cell = getCell(kingPos.r, kingPos.c);
    if (cell) cell.classList.add("check-alert");
}

/* ============================================
   إيجاد الملك المهدد (مبسّط)
   ============================================ */
function findKingUnderThreat() {
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (board[r][c] === "K") return { r, c };
        }
    }
    return null;
}

/* ============================================
   أدوات مساعدة
   ============================================ */
function getCell(r, c) {
    return document.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`);
}