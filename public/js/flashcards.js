
const flashcards = JSON.parse(
    sessionStorage.getItem("flashcardData") || "[]"
);

const flashcard = document.getElementById("flashcard");
const progress = document.getElementById("progress");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const flipBtn = document.getElementById("flipBtn");

let currentIndex = 0;
let showingAnswer = false;

function displayCard() {
    if (flashcards.length === 0) {
        flashcard.textContent =
            "No flashcards found. Please generate flashcards first.";

        progress.textContent = "";
        prevBtn.disabled = true;
        nextBtn.disabled = true;
        flipBtn.disabled = true;
        return;
    }

    const card = flashcards[currentIndex];

    flashcard.textContent = showingAnswer
        ? card.back
        : card.front;

    progress.textContent =
        `Card ${currentIndex + 1} of ${flashcards.length}`;

    flipBtn.textContent = showingAnswer
        ? "Show Question"
        : "Show Answer";

    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === flashcards.length - 1;
}

function flipCard() {
    showingAnswer = !showingAnswer;
    displayCard();
}

function previousCard() {
    if (currentIndex > 0) {
        currentIndex--;
        showingAnswer = false;
        displayCard();
    }
}

function nextCard() {
    if (currentIndex < flashcards.length - 1) {
        currentIndex++;
        showingAnswer = false;
        displayCard();
    }
}

flashcard.addEventListener("click", flipCard);
flipBtn.addEventListener("click", flipCard);
prevBtn.addEventListener("click", previousCard);
nextBtn.addEventListener("click", nextCard);

displayCard();
