const form = document.querySelector("form");
const status = form.querySelector("output");
// A Pages deployment needs a separate private application receiver.
if (location.hostname.endsWith(".github.io")) {
  form.hidden = true;
  document.querySelector("#formtitle").textContent = "Набор готовится к открытию";
  document.querySelector("#formtitle + p").textContent = "Здесь появится анкета для участия в закрытой бете. Пока можно посмотреть, как Канон разбирает рукопись.";
  document.querySelectorAll('a[href="#apply"]').forEach(link => { link.textContent = "Статус набора"; });
}
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = form.querySelector("button");
  if (button.disabled) return;
  button.disabled = true;
  status.textContent = "Отправляем заявку…";
  const data = Object.fromEntries(new FormData(form));
  data.creative = creative
    ? campaign
    : campaign === "links"
      ? "links"
      : "direct";
  data.consent = form.elements.consent.checked;
  try {
    const response = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error();
    form.replaceChildren(status);
    status.tabIndex = -1;
    status.textContent =
      "Заявка принята. Спасибо! При отборе участников мы свяжемся с вами по указанной почте.";
    status.focus();
  } catch {
    status.textContent =
      "Не удалось отправить заявку. Проверьте соединение и попробуйте ещё раз.";
    button.disabled = false;
  }
});

const chapters = [...document.querySelectorAll(".chapters button")];
const excerpt = document.querySelector(".excerpt");
const fields = [...excerpt.children];
const examples = [
  fields.map((field) => field.textContent),
  [
    "Методика · абзац 8",
    "«Состав выборки приведён в таблице 4».",
    "Таблица не найдена",
    "В документе есть таблицы 1, 2 и 3. Сверьте номер со списком таблиц после переноса раздела.",
  ],
  [
    "Результаты · абзац 2",
    "«В эксперименте участвовали 48 человек».",
    "Разные значения для одной выборки",
    "В методике указаны 46 участников. Проверьте, какое число относится к этому эксперименту.",
  ],
];
chapters.forEach((button, index) =>
  button.addEventListener("click", () => {
    chapters.forEach((item) =>
      item.setAttribute("aria-pressed", String(item === button)),
    );
    excerpt.style.setProperty(
      "--group",
      button.style.getPropertyValue("--group"),
    );
    fields.forEach((field, i) => {
      field.textContent = examples[index][i];
    });
  }),
);

const proof = document.querySelector(".proof");
const toggle = proof.querySelector(".review-toggle");
const verdict = proof.querySelector(".verdict");
const campaign = new URLSearchParams(location.search).get("utm_content");
const creatives = {
  numbers: {
    title: "В методике 46.",
    accent: "В выводах 48?",
    lead: "После пересчёта выборки старое число может остаться в соседней главе. Канон сопоставляет упоминания и показывает оба фрагмента для сверки.",
    quote: "«В исследовании участвовали ",
    mark: "48",
    end: " человек».",
    issue: "Сверьте объём выборки",
    reason: "В методике указаны 46 участников.",
    chapter: 2,
  },
  terms: {
    title: "Одно сокращение.",
    accent: "Два смысла?",
    lead: "В разных главах одно сокращение легко расшифровать по-разному. Канон отмечает такие места, чтобы автор мог проверить термин перед сдачей.",
    quote: "«Для обработки использовали метод ",
    mark: "МК",
    end: "».",
    issue: "Сверьте расшифровку",
    reason: "В рукописи МК обозначает два разных метода.",
    chapter: 0,
  },
};
const creative = Object.hasOwn(creatives, campaign) && creatives[campaign];
if (creative) {
  const title = document.querySelector("h1");
  const accent = document.createElement("em");
  accent.textContent = creative.accent;
  title.replaceChildren(creative.title, document.createElement("br"), accent);
  document.querySelector(".lead").textContent = creative.lead;
  const mark = document.createElement("mark");
  mark.textContent = creative.mark;
  proof
    .querySelector("blockquote")
    .replaceChildren(creative.quote, mark, creative.end);
  const issue = document.createElement("b");
  issue.textContent = creative.issue;
  verdict.replaceChildren(issue, document.createElement("br"), creative.reason);
  chapters[creative.chapter].click();
} else {
  chapters[1].click();
}
const reviewedMessage = verdict.cloneNode(true);
toggle.addEventListener("click", () => {
  const reviewed = toggle.getAttribute("aria-pressed") !== "true";
  toggle.setAttribute("aria-pressed", String(reviewed));
  proof.dataset.reviewed = String(reviewed);
  if (reviewed) {
    verdict.replaceChildren(...reviewedMessage.cloneNode(true).childNodes);
  } else {
    verdict.textContent = "Исходный фрагмент рукописи";
  }
});
const motion = matchMedia("(prefers-reduced-motion: no-preference)");
chapters.forEach((button) =>
  button.addEventListener("click", () => {
    if (!motion.matches) return;
    for (const field of fields) {
      field.getAnimations().forEach((animation) => animation.cancel());
      field.animate(
        [
          { opacity: 0, transform: "translateX(-8px)" },
          { opacity: 1, transform: "translateX(0)" },
        ],
        { duration: 280, easing: "ease-out" },
      );
    }
  }),
);
