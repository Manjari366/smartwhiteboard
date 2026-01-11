// Math addition game with emoji + voice feedback

document.addEventListener("DOMContentLoaded", () => {
  const numAEl = document.getElementById("numA");
  const numBEl = document.getElementById("numB");
  const scoreEl = document.getElementById("score");
  const questionCountEl = document.getElementById("questionCount");
  const optionsGrid = document.getElementById("optionsGrid");
  const feedbackArea = document.getElementById("feedbackArea");

  let correctAnswer = 0;
  let score = 0;
  let questionCount = 0;

  function speak(text) {
    if (!("speechSynthesis" in window)) return;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-US";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  }

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function generateQuestion() {
    const a = randomInt(1, 40);
    const b = randomInt(1, 40);
    correctAnswer = a + b;
    numAEl.textContent = a;
    numBEl.textContent = b;
    questionCount += 1;
    questionCountEl.textContent = questionCount.toString();

    // Generate options (1 correct, 3 distractors)
    const options = new Set([correctAnswer]);
    while (options.size < 4) {
      const delta = randomInt(-7, 7) || 1;
      options.add(correctAnswer + delta);
    }
    const shuffled = Array.from(options).sort(() => Math.random() - 0.5);

    optionsGrid.innerHTML = "";
    shuffled.forEach((value) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      btn.textContent = value.toString();
      btn.addEventListener("click", () => handleAnswer(btn, value));
      optionsGrid.appendChild(btn);
    });

    feedbackArea.textContent = "What is the correct answer? 🤔";
  }

  function handleAnswer(button, value) {
    const isCorrect = value === correctAnswer;
    if (isCorrect) {
      score += 1;
      scoreEl.textContent = score.toString();
      feedbackArea.textContent = "⭐ Correct! Great job! 😊";
      button.classList.add("correct");
      speak("Great job!");
    } else {
      feedbackArea.textContent = "😢 Oops, that's not right. Try again!";
      button.classList.add("wrong");
      speak("Try again");
    }

    // Disable all buttons briefly
    const buttons = optionsGrid.querySelectorAll("button");
    buttons.forEach((b) => (b.disabled = true));

    setTimeout(() => {
      buttons.forEach((b) => b.classList.remove("correct", "wrong"));
      buttons.forEach((b) => (b.disabled = false));
      generateQuestion();
    }, 1200);
  }

  // Start first question
  generateQuestion();
});


