const pages = [
    {
        text: "A gente se conheceu como o pior duo do LoL… Mas a amizade veio antes mesmo da gente se ver",
        image: "assets/puzzle_images/juntos1.jpeg"
    },
    {
        text: "Em pouco tempo já me seduziu com o seu jeito carismatico...",
        image: "assets/puzzle_images/juntos2.jpeg"
    },
    {
        text: "Entre idas e vindas da vida… A gente aprendeu coisas juntos. Eu acho.",
        image: "assets/puzzle_images/juntos3.jpeg"
    },
    {
        text: "A gente até tentou viajar juntos…",
        image: "assets/puzzle_images/juntos4.jpeg"
    },
    {
        text: "Nem sempre as coisas aconteceram como a gente imaginava… Mas cada momento contigo foi especial.",
        image: "assets/puzzle_images/juntos5.jpeg"
    }
];

const bookShell = document.getElementById("bookShell");
const bookCover = document.getElementById("bookCover");
const bookContent = document.getElementById("bookContent");
const puzzleGrid = document.getElementById("puzzleGrid");
const pageText = document.getElementById("pageText");
const pageCounter = document.getElementById("pageCounter");
const statusMessage = document.getElementById("statusMessage");
const finalScreen = document.getElementById("finalScreen");
const pageLayout = document.getElementById("pageLayout");
const fullImageReveal = document.getElementById("fullImageReveal");
const restartButton = document.getElementById("restartButton");
const finalControls = document.getElementById("finalControls");
const albumPrevBtn = document.getElementById("albumPrevBtn");
const albumNextBtn = document.getElementById("albumNextBtn");

let albumIndex = 0;

let currentPageIndex = 0;
let selectedPieceIndex = null;
let currentArrangement = [];
let isTransitioning = false;

function createSolvedArrangement() {
    return Array.from({ length: 9 }, (_, index) => index);
}

function shuffleArrangement() {
    const arr = createSolvedArrangement();

    for (let i = arr.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }

    if (arr.every((value, index) => value === index)) {
        [arr[0], arr[1]] = [arr[1], arr[0]];
    }

    return arr;
}

function renderPuzzle() {
    const page = pages[currentPageIndex];
    puzzleGrid.innerHTML = "";

    currentArrangement.forEach((pieceValue, gridIndex) => {
        const piece = document.createElement("button");
        piece.type = "button";
        piece.className = "piece";
        piece.dataset.gridIndex = String(gridIndex);
        piece.dataset.pieceValue = String(pieceValue);

        const row = Math.floor(pieceValue / 3);
        const col = pieceValue % 3;
        piece.style.backgroundImage = `url(${page.image})`;
        piece.style.backgroundPosition = `${col * 50}% ${row * 50}%`;

        piece.addEventListener("click", onPieceClick);
        puzzleGrid.appendChild(piece);
    });

    selectedPieceIndex = null;
    statusMessage.textContent = "Monte a lembranca para virar a pagina.";
}

function onPieceClick(event) {
    if (isTransitioning) {
        return;
    }

    const clickedPiece = event.currentTarget;
    const clickedIndex = Number(clickedPiece.dataset.gridIndex);

    if (selectedPieceIndex === null) {
        selectedPieceIndex = clickedIndex;
        clickedPiece.classList.add("selected");
        return;
    }

    if (selectedPieceIndex === clickedIndex) {
        clickedPiece.classList.remove("selected");
        selectedPieceIndex = null;
        return;
    }

    swapPieces(selectedPieceIndex, clickedIndex);
    selectedPieceIndex = null;
    renderPuzzle();

    const swappedPieces = puzzleGrid.querySelectorAll(".piece");
    swappedPieces.forEach((piece) => piece.classList.add("swap-flash"));

    if (isSolved()) {
        handlePuzzleSolved();
    }
}

function swapPieces(indexA, indexB) {
    [currentArrangement[indexA], currentArrangement[indexB]] = [
        currentArrangement[indexB],
        currentArrangement[indexA]
    ];
}

function isSolved() {
    return currentArrangement.every((value, index) => value === index);
}

function playPageTurnSound() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
        return;
    }

    const ctx = new AudioCtx();
    const duration = 0.13;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(540, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + duration);

    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);

    oscillator.onended = () => {
        ctx.close();
    };
}

function loadPage(pageIndex) {
    const page = pages[pageIndex];
    currentArrangement = shuffleArrangement();
    pageText.textContent = page.text;
    pageCounter.textContent = String(pageIndex + 1);
    renderPuzzle();
}

function animatePageTurn(nextAction) {
    isTransitioning = true;
    bookContent.classList.add("turning");
    playPageTurnSound();

    setTimeout(() => {
        bookContent.classList.remove("turning");
        nextAction();
        isTransitioning = false;
    }, 740);
}

function handlePuzzleSolved() {
    isTransitioning = true;
    statusMessage.textContent = "Lembranca completa!";

    const page = pages[currentPageIndex];
    fullImageReveal.style.backgroundImage = `url(${page.image})`;
    fullImageReveal.classList.remove("hidden");
    requestAnimationFrame(() => {
        fullImageReveal.classList.add("visible");
    });

    setTimeout(() => {
        const hasNextPage = currentPageIndex + 1 < pages.length;

        const afterTurn = hasNextPage
            ? () => { currentPageIndex += 1; loadPage(currentPageIndex); }
            : showFinalScreen;

        animatePageTurn(() => {
            fullImageReveal.classList.remove("visible");
            fullImageReveal.classList.add("hidden");
            fullImageReveal.style.backgroundImage = "";
            afterTurn();
        });
    }, 1800);
}

function closeBookToCover() {
    finalControls.classList.add("hidden");
    finalScreen.classList.remove("visible");
    finalScreen.setAttribute("aria-hidden", "true");
    fullImageReveal.classList.remove("visible");
    fullImageReveal.classList.add("hidden");
    fullImageReveal.style.backgroundImage = "";
    puzzleGrid.classList.remove("hidden");
    statusMessage.classList.remove("hidden");
    setTimeout(() => {
        finalScreen.classList.add("hidden");
        pageLayout.classList.remove("hidden");
        bookShell.classList.remove("open");
        bookContent.setAttribute("aria-hidden", "true");
    }, 380);
}

function updateAlbumView(index) {
    albumPrevBtn.disabled = false;
    albumNextBtn.disabled = index >= pages.length;

    if (index < 0) {
        closeBookToCover();
        return;
    }

    if (index === pages.length) {
        pageLayout.classList.add("hidden");
        finalScreen.classList.remove("hidden");
        finalScreen.setAttribute("aria-hidden", "false");
    } else {
        finalScreen.classList.add("hidden");
        finalScreen.setAttribute("aria-hidden", "true");

        const page = pages[index];
        pageText.textContent = page.text;
        pageCounter.textContent = String(index + 1);

        puzzleGrid.classList.add("hidden");
        statusMessage.classList.add("hidden");

        fullImageReveal.style.backgroundImage = `url(${page.image})`;
        fullImageReveal.classList.remove("hidden");
        fullImageReveal.classList.add("visible");

        pageLayout.classList.remove("hidden");
    }
}

function showFinalScreen() {
    albumIndex = pages.length;
    finalControls.classList.remove("hidden");
    pageLayout.classList.add("hidden");
    finalScreen.classList.remove("hidden");
    finalScreen.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => {
        finalScreen.classList.add("visible");
    });
}

function hideFinalScreen() {
    finalControls.classList.add("hidden");
    finalScreen.classList.remove("visible");
    finalScreen.setAttribute("aria-hidden", "true");
    fullImageReveal.classList.remove("visible");
    fullImageReveal.classList.add("hidden");
    fullImageReveal.style.backgroundImage = "";
    puzzleGrid.classList.remove("hidden");
    statusMessage.classList.remove("hidden");
    setTimeout(() => {
        finalScreen.classList.add("hidden");
        pageLayout.classList.remove("hidden");
    }, 380);
}

function startGame() {
    bookShell.classList.add("open");
    bookContent.setAttribute("aria-hidden", "false");
    currentPageIndex = 0;
    loadPage(currentPageIndex);
}

bookCover.addEventListener("click", () => {
    if (bookShell.classList.contains("open")) {
        return;
    }

    startGame();
});

restartButton.addEventListener("click", () => {
    closeBookToCover();
});

albumPrevBtn.addEventListener("click", () => {
    if (albumIndex > 0) {
        albumIndex -= 1;
        updateAlbumView(albumIndex);
    }
});

albumNextBtn.addEventListener("click", () => {
    if (albumIndex < pages.length) {
        albumIndex += 1;
        updateAlbumView(albumIndex);
    }
});
