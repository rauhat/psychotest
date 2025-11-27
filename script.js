// Тест сұрақтары (қазақ тілінде)
const questions = [
  {
    text: "Мен әрқашан адамдарды өзіме жақсылық жасауға оңай көндіремін.",
    category: "Ықпал ету",
  },
  {
    text: "Қиын жағдайларда мен мәселенің барлық тараптарын тыңдауға тырысамын.",
    category: "Әділеттілік",
  },
  {
    text: "Егер әріптесім менің жұмысыма кедергі келтірсе, мен онымен тікелей сөйлесемін.",
    category: "Тікелей қарым-қатынас",
  },
  {
    text: "Мен дау-дамайды болдырмау үшін кейде өз мүдделерімнен бас тарта аламын.",
    category: "Ымыраға келу",
  },
  {
    text: "Мен дау-дамай кезінде эмоцияларымды бақылауда ұстай аламын.",
    category: "Өзін-өзі бақылау",
  },
  {
    text: "Дауласқаннан гөрі, екі тарапқа да тиімді ортақ шешім табуға ұмтыламын.",
    category: "Шешім қабылдау",
  },
  {
    text: "Мен пікірталас кезінде әрдайым өзімнің дұрыс екеніме сенімдімін.",
    category: "Өз-өзіне сенімділік",
  },
  {
    text: "Мен қақтығыс кезінде өзгелердің сезімдеріне оңай кіре аламын (эмпатия).",
    category: "Эмпатия",
  },
  {
    text: "Жұмыс орнындағы мәселелерді шешу үшін, мен әкімшілік ресурстарды қолданудан қорықпаймын.",
    category: "Жүйелілік",
  },
  {
    text: "Біреу маған қарсы шықса, мен оны жеке шабуыл деп қабылдаймын.",
    category: "Қақтығысты қабылдау",
  },
];

let userAnswers = new Array(questions.length).fill(0);
let chartInstance = null;

const quizContainer = document.getElementById("quiz-container");
const submitBtn = document.getElementById("submit-btn");
const startScreen = document.getElementById("start-screen");
const resultsContainer = document.getElementById("results-container");

// Масштабтың барлық бес нүктесіне арналған толық қазақша белгілер
const labels = [
  "Келіспеймін",
  "Келіспеуге жақын",
  "Бейтарап",
  "Келісуге жақын",
  "Келісемін",
];

// --- 1. Тестті Бастау ---
function startQuiz() {
  startScreen.style.display = "none";
  quizContainer.style.display = "block";
  renderQuiz();
}

// --- 2. Сұрақтарды Көрсету ---
function renderQuiz() {
  quizContainer.innerHTML = "";
  userAnswers.fill(0);
  submitBtn.style.display = "none";

  questions.forEach((q, index) => {
    const block = document.createElement("div");
    block.classList.add("question-block");

    // Масштабтың әр нүктесіне белгілерді қосу
    const ratingOptionsHTML = labels
      .map(
        (label, i) => `
            <div class="rating-option" data-value="${i + 1}">
                <div class="rating-circle"></div>
                <span class="rating-label">${label}</span>
            </div>
        `
      )
      .join("");

    block.innerHTML = `
            <div class="question-text">${index + 1}. ${q.text}</div>
            <div class="rating-scale" data-index="${index}">
                ${ratingOptionsHTML}
            </div>
        `;
    quizContainer.appendChild(block);
  });

  document.querySelectorAll(".rating-option").forEach((option) => {
    option.addEventListener("click", handleAnswer);
  });
}

function handleAnswer(event) {
  let option = event.currentTarget;
  let value = parseInt(option.getAttribute("data-value"));
  let scale = option.closest(".rating-scale");
  let questionIndex = parseInt(scale.getAttribute("data-index"));

  // Бұрын таңдалғанды тазарту
  scale
    .querySelectorAll(".rating-option")
    .forEach((opt) => opt.classList.remove("selected"));

  // Жаңа таңдауды белгілеу
  option.classList.add("selected");
  userAnswers[questionIndex] = value;
  checkCompletion();
}

function checkCompletion() {
  const allAnswered = userAnswers.every((answer) => answer !== 0);
  submitBtn.style.display = allAnswered ? "block" : "none";
}

// --- 3. Нәтижелерді Көрсету және Есептеу ---
function showResults() {
  if (userAnswers.some((answer) => answer === 0)) {
    alert("Тестті аяқтау үшін барлық сұрақтарға жауап беріңіз!");
    return;
  }

  quizContainer.style.display = "none";
  submitBtn.style.display = "none";
  resultsContainer.style.display = "block";

  const results = {};
  const categoryCounts = {};

  questions.forEach((q, index) => {
    const category = q.category;
    const score = userAnswers[index];

    if (!results[category]) {
      results[category] = 0;
      categoryCounts[category] = 0;
    }
    results[category] += score;
    categoryCounts[category] += 1;
  });

  const averageScores = {};
  for (const cat in results) {
    averageScores[cat] = results[cat] / categoryCounts[cat];
  }

  renderChart(averageScores);
  renderPercentagesAndConclusion(averageScores);
}

// --- 4. Графикті Көрсету (Radar Chart) ---
function renderChart(scores) {
  const ctx = document.getElementById("results-chart").getContext("2d");

  if (chartInstance) {
    chartInstance.destroy();
  }

  const labels = Object.keys(scores);
  const data = Object.values(scores);

  chartInstance = new Chart(ctx, {
    type: "radar",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Орташа балл (1-5 шкала бойынша)",
          data: data,
          backgroundColor: "rgba(0, 123, 255, 0.2)",
          borderColor: "rgba(0, 123, 255, 1)",
          borderWidth: 2,
          pointBackgroundColor: "rgba(0, 123, 255, 1)",
        },
      ],
    },
    options: {
      scales: {
        r: {
          suggestedMin: 1,
          suggestedMax: 5,
          ticks: { stepSize: 1, display: true },
          pointLabels: { font: { size: 14 } },
          grid: { color: "rgba(0, 0, 0, 0.1)" },
        },
      },
      plugins: {
        legend: { display: false },
        title: { display: true, text: "Дау-дамайды шешу дағдыларының профилі" },
      },
    },
  });
}

// --- 5. Пайыздар мен Қорытынды ---
function renderPercentagesAndConclusion(scores) {
  const totalMaxScore = questions.length * 5;
  const totalUserScore = userAnswers.reduce((sum, current) => sum + current, 0);
  const overallPercentage = ((totalUserScore / totalMaxScore) * 100).toFixed(0);

  let conclusionText = "";
  const avgScore = totalUserScore / questions.length;

  // Ең төменгі және ең жоғары балл жинаған санаттарды табу
  const sortedScores = Object.entries(scores).sort(([, a], [, b]) => a - b);
  const lowestSkill = sortedScores[0];
  const highestSkill = sortedScores[sortedScores.length - 1];

  // Қорытындылар деңгейлері (5 деңгей)
  if (avgScore >= 4.5) {
    conclusionText = `
            <h3>👑 Қорытынды: Ең Жоғары Деңгей. Табиғи Көшбасшы!</h3>
            <p><strong>Өндірістік дау-дамайларды басқаруда сіздің дағдыларыңыз ең жоғары деңгейде.</strong> Сіз мәселелерді **конструктивті**, **әділ** және **жүйелі** жолмен шеше аласыз. Сіздің **${highestSkill[0]}** дағдыңыз ерекше дамыған, бұл сіздің тиімділігіңіздің кілті. Сіздің көзқарасыңыз кез келген ұжымға үлгі болады.</p>
        `;
  } else if (avgScore >= 3.8) {
    conclusionText = `
            <h3>🌟 Қорытынды: Жоғары Деңгей. Тиімді Шешуші!</h3>
            <p><strong>Сіз дау-дамайларды басқаруда жоғары деңгейлі дағдыларды көрсеттіңіз.</strong> Сіз **тікелей қарым-қатынасқа** және **әділдікке** үлкен мән бересіз. График бойынша, сіздің ең күшті жағыңыз - **${highestSkill[0]}**. Сізге тек **${lowestSkill[0]}** сияқты әлсіз тұстарыңызды дамытуға назар аудару керек, бірақ жалпы алғанда, сіздің әдісіңіз өте тиімді.</p>
        `;
  } else if (avgScore >= 3.0) {
    conclusionText = `
            <h3>👍 Қорытынды: Орташа Деңгей. Тепе-теңдікті Ұстаушы!</h3>
            <p><strong>Сіз дау-дамайларды басқаруда тұрақты және тиімді нәтижелер көрсетесіз.</strong> Сіз **ымыраға келуге** дайынсыз және көбінесе мәселелерді шешуге ұмтыласыз. Сіздің ең дамыған дағдыңыз - **${highestSkill[0]}**. Дегенмен, **${lowestSkill[0]}** бағаңыз төмендеу, бұл сіздің кейде қақтығыстардан аулақ болуға бейім екеніңізді көрсетеді. Бұл дағдыны дамытуға назар аударуыңыз керек.</p>
        `;
  } else if (avgScore >= 2.3) {
    conclusionText = `
            <h3>⚠️ Қорытынды: Сақтық Деңгейі. Дамыту Қажет!</h3>
            <p><strong>Сізге дау-дамайларды басқару дағдыларын дамытуға назар аудару қажет.</strong> Сіздің жауаптарыңыз **шиеленісті жағдайларда тиімді шешім қабылдауға** қиындық тудыратынын көрсетеді. Сіздің ең төменгі баллыңыз **${lowestSkill[0]}** санатында. Бұл саладағы біліктілікті арттыру курстарынан өтуді ұсынамыз. Қақтығысты жеке қабылдамауға тырысыңыз (**Қақтығысты қабылдау** санатына назар аударыңыз).</p>
        `;
  } else {
    conclusionText = `
            <h3>⛔ Қорытынды: Төменгі Деңгей. Өзгерістер Кажет!</h3>
            <p><strong>Сіздің дау-дамайларды шешуге деген қарым-қатынасыңыз өндірістік ортаға аз тиімді.</strong> Сіздің жауаптарыңыз ұжымдағы проблемаларды шешуден гөрі, олардан аулақ болуға бейім екеніңізді көрсетеді. Әсіресе **${lowestSkill[0]}** және **Тікелей қарым-қатынас** дағдыларын дамытуға көңіл бөліңіз. Тиімді қарым-қатынас құру және эмоцияларды бақылауды үйрену сізге көмектеседі.</p>
        `;
  }

  document.getElementById("percentages").innerHTML = `
        <p><strong>Жалпы нәтиже:</strong> Сіз максималды ұпайдың <strong>${overallPercentage}%</strong> жинадыңыз. (Орташа балл: ${avgScore.toFixed(
    2
  )})</p>
    `;
  document.getElementById("conclusion").innerHTML = conclusionText;
}

// --- 6. Тестті Қайта Бастау ---
function restartQuiz() {
  resultsContainer.style.display = "none";
  startScreen.style.display = "block";

  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }
  userAnswers.fill(0);
  submitBtn.style.display = "none";
}
