/**
 * Soda Tierlist – Main Application Logic
 * Handles drag-and-drop, scoring, and post-submit answer/guess toggle.
 */

(function () {
    "use strict";

    // --- State ---
    let currentCategory = "sugar";
    let submitted = false;
    let showingAnswers = false;
    let userGuess = {};     // { sodaId: tierLetter | "pool" }
    let scoreResults = [];  // [{ soda, userTier, correctTier, isCorrect }]

    // --- DOM refs ---
    const pool = document.getElementById("soda-pool");
    const tierDropzones = {
        S: document.getElementById("tier-S"),
        A: document.getElementById("tier-A"),
        B: document.getElementById("tier-B"),
        C: document.getElementById("tier-C"),
        D: document.getElementById("tier-D"),
        F: document.getElementById("tier-F"),
    };
    const btnSubmit = document.getElementById("btn-submit");
    const btnReset = document.getElementById("btn-reset");
    const btnTryAgain = document.getElementById("btn-try-again");
    const btnShowAnswers = document.getElementById("btn-show-answers");
    const scoreBanner = document.getElementById("score-banner");
    const scoreText = document.getElementById("score-text");
    const scoreEmoji = document.getElementById("score-emoji");
    const categorySelect = document.getElementById("category-select");
    const categoryDescription = document.getElementById("category-description");

    const TIER_ORDER = ["S", "A", "B", "C", "D", "F"];

    // --- Touch drag state ---
    let touchDragCard = null;
    let touchClone = null;
    let touchOffsetX = 0;
    let touchOffsetY = 0;
    let currentDropTarget = null;

    // --- Initialize ---
    function init() {
        renderSodaCards();
        updateTierRanges();
        bindEvents();
        updateSubmitButton();
    }

    // --- Render soda cards into the pool ---
    function renderSodaCards() {
        pool.innerHTML = "";
        const shuffled = [...SODAS].sort(() => Math.random() - 0.5);
        shuffled.forEach((soda) => {
            pool.appendChild(createSodaCard(soda));
        });
    }

    function createSodaCard(soda) {
        const card = document.createElement("div");
        card.className = "soda-card";
        card.id = `card-${soda.id}`;
        card.draggable = true;
        card.dataset.sodaId = soda.id;
        card.setAttribute("title", soda.name);
        card.innerHTML = `
      <img class="soda-logo" src="${soda.logo}" alt="${soda.name}" draggable="false" />
    `;
        card.addEventListener("dragstart", onDragStart);
        card.addEventListener("dragend", onDragEnd);
        card.addEventListener("touchstart", onTouchStart, { passive: false });
        return card;
    }

    // --- Drag & Drop (Desktop) ---
    function onDragStart(e) {
        if (submitted) return e.preventDefault();
        e.dataTransfer.setData("text/plain", e.target.closest(".soda-card").dataset.sodaId);
        e.target.closest(".soda-card").classList.add("dragging");
    }

    function onDragEnd(e) {
        e.target.closest(".soda-card").classList.remove("dragging");
        clearAllDragOver();
    }

    function onDragOver(e) {
        if (submitted) return;
        e.preventDefault();
        e.currentTarget.closest(".tier-row, .soda-pool").classList.add("drag-over");
    }

    function onDragLeave(e) {
        const container = e.currentTarget.closest(".tier-row, .soda-pool") || e.currentTarget;
        if (!container.contains(e.relatedTarget)) {
            container.classList.remove("drag-over");
        }
    }

    function onDrop(e) {
        if (submitted) return;
        e.preventDefault();
        const sodaId = e.dataTransfer.getData("text/plain");
        const card = document.getElementById(`card-${sodaId}`);
        if (!card) return;
        e.currentTarget.appendChild(card);
        clearAllDragOver();
        updateSubmitButton();
    }

    function onPoolDragOver(e) {
        if (submitted) return;
        e.preventDefault();
        pool.classList.add("drag-over");
    }

    function onPoolDragLeave(e) {
        if (!pool.contains(e.relatedTarget)) {
            pool.classList.remove("drag-over");
        }
    }

    function onPoolDrop(e) {
        if (submitted) return;
        e.preventDefault();
        const sodaId = e.dataTransfer.getData("text/plain");
        const card = document.getElementById(`card-${sodaId}`);
        if (!card) return;
        pool.appendChild(card);
        clearAllDragOver();
        updateSubmitButton();
    }

    function clearAllDragOver() {
        document.querySelectorAll(".drag-over").forEach((el) => el.classList.remove("drag-over"));
    }

    // --- Touch Drag & Drop (Mobile) ---
    function onTouchStart(e) {
        if (submitted) return;
        const card = e.target.closest(".soda-card");
        if (!card) return;
        e.preventDefault();

        touchDragCard = card;
        const touch = e.touches[0];
        const rect = card.getBoundingClientRect();
        touchOffsetX = touch.clientX - rect.left;
        touchOffsetY = touch.clientY - rect.top;

        touchClone = card.cloneNode(true);
        touchClone.classList.add("dragging");
        touchClone.style.position = "fixed";
        touchClone.style.zIndex = "9999";
        touchClone.style.pointerEvents = "none";
        touchClone.style.width = rect.width + "px";
        touchClone.style.opacity = "0.85";
        touchClone.style.transform = "scale(1.05)";
        touchClone.style.boxShadow = "0 8px 32px rgba(108,92,231,0.4)";
        document.body.appendChild(touchClone);
        positionClone(touch);

        card.style.opacity = "0.3";

        document.addEventListener("touchmove", onTouchMove, { passive: false });
        document.addEventListener("touchend", onTouchEnd);
    }

    function onTouchMove(e) {
        if (!touchDragCard) return;
        e.preventDefault();
        const touch = e.touches[0];
        positionClone(touch);

        const el = document.elementFromPoint(touch.clientX, touch.clientY);
        const newTarget = el ? (el.closest(".tier-dropzone") || (el.closest(".soda-pool") ? pool : null)) : null;

        if (currentDropTarget !== newTarget) {
            if (currentDropTarget) {
                const row = currentDropTarget.closest(".tier-row");
                if (row) row.classList.remove("drag-over");
                if (currentDropTarget === pool) pool.classList.remove("drag-over");
            }
            currentDropTarget = newTarget;
            if (currentDropTarget) {
                const row = currentDropTarget.closest(".tier-row");
                if (row) row.classList.add("drag-over");
                if (currentDropTarget === pool) pool.classList.add("drag-over");
            }
        }
    }

    function onTouchEnd(e) {
        if (!touchDragCard) return;

        if (currentDropTarget) {
            if (currentDropTarget.classList.contains("tier-dropzone")) {
                currentDropTarget.appendChild(touchDragCard);
            } else if (currentDropTarget === pool) {
                pool.appendChild(touchDragCard);
            }
        }

        touchDragCard.style.opacity = "";
        if (touchClone && touchClone.parentNode) {
            touchClone.parentNode.removeChild(touchClone);
        }
        clearAllDragOver();
        touchDragCard = null;
        touchClone = null;
        currentDropTarget = null;

        document.removeEventListener("touchmove", onTouchMove);
        document.removeEventListener("touchend", onTouchEnd);

        updateSubmitButton();
    }

    function positionClone(touch) {
        if (!touchClone) return;
        touchClone.style.left = (touch.clientX - touchOffsetX) + "px";
        touchClone.style.top = (touch.clientY - touchOffsetY) + "px";
    }

    // --- Submit & Scoring ---
    function updateSubmitButton() {
        const placed = Object.values(tierDropzones).reduce(
            (count, zone) => count + zone.querySelectorAll(".soda-card").length, 0
        );
        btnSubmit.disabled = placed === 0 || submitted;
    }

    function submitGuess() {
        if (submitted) return;
        submitted = true;

        // Save user's guess positions
        userGuess = {};
        scoreResults = [];

        TIER_ORDER.forEach((tier) => {
            const cards = tierDropzones[tier].querySelectorAll(".soda-card");
            cards.forEach((card) => {
                userGuess[card.dataset.sodaId] = tier;
            });
        });
        pool.querySelectorAll(".soda-card").forEach((card) => {
            userGuess[card.dataset.sodaId] = "pool";
        });

        // Score each soda
        let exactMatches = 0;
        let partialMatches = 0;

        SODAS.forEach((soda) => {
            const correctTier = getCorrectTier(soda, currentCategory);
            const userTier = userGuess[soda.id];
            const card = document.getElementById(`card-${soda.id}`);

            let isCorrect = false;
            let isPartial = false;

            if (userTier && userTier !== "pool") {
                const userIdx = TIER_ORDER.indexOf(userTier);
                const correctIdx = TIER_ORDER.indexOf(correctTier);
                const diff = Math.abs(userIdx - correctIdx);

                if (userTier === correctTier) {
                    isCorrect = true;
                    exactMatches++;
                } else if (diff === 1) {
                    isPartial = true;
                    partialMatches++;
                }
            }

            // Apply green/red border
            if (card) {
                card.classList.remove("guess-correct", "guess-wrong");
                if (isCorrect) {
                    card.classList.add("guess-correct");
                } else {
                    card.classList.add("guess-wrong");
                }
            }

            scoreResults.push({ soda, userTier, correctTier, isCorrect });
        });

        // Show score banner
        const score = exactMatches + partialMatches * 0.5;
        const total = SODAS.length;
        const pct = Math.round((score / total) * 100);

        let emoji = "😬";
        if (pct >= 90) emoji = "🏆";
        else if (pct >= 70) emoji = "🎯";
        else if (pct >= 50) emoji = "👍";
        else if (pct >= 30) emoji = "🤔";

        scoreEmoji.textContent = emoji;
        scoreText.textContent = `You scored ${score}/${total} (${pct}%) — ${exactMatches} exact, ${partialMatches} close`;
        scoreBanner.classList.remove("hidden");

        btnSubmit.disabled = true;
        showingAnswers = false;
        btnShowAnswers.textContent = "👁️ Show Answers";
    }

    // --- Show Answers / Show Your Guess toggle ---
    function toggleAnswers() {
        if (!submitted) return;

        if (showingAnswers) {
            // Restore user's guess
            restoreUserGuess();
            showingAnswers = false;
            btnShowAnswers.textContent = "👁️ Show Answers";
        } else {
            // Show correct answers
            showCorrectAnswers();
            showingAnswers = true;
            btnShowAnswers.textContent = "🔙 Show Your Guess";
        }
    }

    function showCorrectAnswers() {
        // Group sodas by correct tier
        const tierGroups = {};
        TIER_ORDER.forEach((t) => tierGroups[t] = []);

        scoreResults.forEach((r) => {
            tierGroups[r.correctTier].push(r.soda);
        });

        // Sort within each tier by sugar ascending (best → worst, left → right)
        TIER_ORDER.forEach((tier) => {
            tierGroups[tier].sort((a, b) => a[currentCategory] - b[currentCategory]);
        });

        // Place cards in correct tiers (appendChild auto-removes from old parent)
        TIER_ORDER.forEach((tier) => {
            tierGroups[tier].forEach((soda) => {
                const card = document.getElementById(`card-${soda.id}`);
                if (card) {
                    tierDropzones[tier].appendChild(card);
                }
            });
        });
    }

    function restoreUserGuess() {
        // Place cards back in user's guess positions (appendChild auto-removes from old parent)
        SODAS.forEach((soda) => {
            const card = document.getElementById(`card-${soda.id}`);
            if (!card) return;

            const placement = userGuess[soda.id];
            if (placement && placement !== "pool" && tierDropzones[placement]) {
                tierDropzones[placement].appendChild(card);
            } else {
                pool.appendChild(card);
            }
        });
    }

    // --- Reset ---
    function resetGame() {
        submitted = false;
        showingAnswers = false;
        userGuess = {};
        scoreResults = [];
        scoreBanner.classList.add("hidden");

        // Move all cards back to pool and clear result states
        const allCards = document.querySelectorAll(".soda-card");
        allCards.forEach((card) => {
            card.classList.remove("guess-correct", "guess-wrong");
            pool.appendChild(card);
        });

        // Re-shuffle
        const cards = Array.from(pool.children);
        cards.sort(() => Math.random() - 0.5);
        cards.forEach((c) => pool.appendChild(c));

        updateSubmitButton();
    }

    // --- Category change ---
    function onCategoryChange() {
        currentCategory = categorySelect.value;
        const cat = CATEGORIES[currentCategory];
        categoryDescription.textContent = cat.description;

        TIER_ORDER.forEach((tier) => {
            const label = document.querySelector(`.tier-row[data-tier="${tier}"] .tier-label`);
            if (label && cat.tiers[tier]) {
                label.style.background = cat.tiers[tier].color;
            }
        });

        updateTierRanges();
        resetGame();
    }

    // --- Update tier range labels ---
    function updateTierRanges() {
        const cat = CATEGORIES[currentCategory];
        TIER_ORDER.forEach((tier) => {
            const rangeEl = document.getElementById(`range-${tier}`);
            if (rangeEl && cat.tiers[tier]) {
                rangeEl.textContent = cat.tiers[tier].range;
            }
        });
    }

    // --- Event Binding ---
    function bindEvents() {
        // Tier dropzones
        Object.values(tierDropzones).forEach((zone) => {
            zone.addEventListener("dragover", onDragOver);
            zone.addEventListener("dragleave", onDragLeave);
            zone.addEventListener("drop", onDrop);
        });

        document.querySelectorAll(".tier-row").forEach((row) => {
            row.addEventListener("dragover", onDragOver);
            row.addEventListener("dragleave", onDragLeave);
        });

        // Pool drop
        pool.addEventListener("dragover", onPoolDragOver);
        pool.addEventListener("dragleave", onPoolDragLeave);
        pool.addEventListener("drop", onPoolDrop);

        // Buttons
        btnSubmit.addEventListener("click", submitGuess);
        btnReset.addEventListener("click", resetGame);
        btnTryAgain.addEventListener("click", resetGame);
        btnShowAnswers.addEventListener("click", toggleAnswers);

        // Category
        categorySelect.addEventListener("change", onCategoryChange);
    }

    // --- Start ---
    init();
})();
