const chapters = document.querySelector(".chapters");
const buttons = [...chapters.querySelectorAll("button")];

function showExample(id) {
  for (const button of buttons) {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    const selected = panel.id === id;
    button.setAttribute("aria-pressed", String(selected));
    panel.hidden = !selected;
  }
}

for (const button of buttons) {
  button.addEventListener("click", () =>
    showExample(button.getAttribute("aria-controls")),
  );
}

const proof = document.querySelector(".proof");
const verdict = proof.querySelector(".verdict");
const toggle = proof.querySelector(".review-toggle");
const creatives = {
  links: {
    title: "Таблицу убрали.",
    accent: "А ссылку?",
    lead: "После перенумерации таблиц в договоре могла остаться старая ссылка. Откройте файл Word в Каноне и сверьте отсылки с подписями. Договор останется у вас.",
    example: "case-contract",
    issue: "Проверьте ссылку",
    reason:
      "В пункте указана таблица 12. Приложение заканчивается таблицей 11.",
  },
  numbers: {
    title: "В методике 46.",
    accent: "В выводах 48?",
    lead: "После пересчёта выборки в выводах могло остаться прежнее число. Канон покажет оба фрагмента в вашем черновике. Для сверки достаточно компьютера с Windows.",
    example: "case-study",
    issue: "Сверьте объём выборки",
    reason:
      "Уточните, речь идёт обо всех участниках или о тех, кто завершил тест.",
  },
  terms: {
    title: "Одно сокращение.",
    accent: "Два смысла?",
    lead: "Когда разделы пишут разные авторы, одни и те же буквы могут означать разные вещи. Сверьте расшифровки локально перед тем, как передать техническое задание коллегам.",
    example: "case-spec",
    issue: "Две расшифровки «МК»",
    reason:
      "В перечне оборудования и в порядке испытаний так названы разные модули.",
  },
};
const campaign = new URLSearchParams(location.search).get("utm_content");
const creative = Object.hasOwn(creatives, campaign)
  ? creatives[campaign]
  : null;

if (creative) {
  const title = document.querySelector("h1");
  const accent = document.createElement("em");
  accent.textContent = creative.accent;
  title.replaceChildren(creative.title, " ", accent);
  document.querySelector(".lead").textContent = creative.lead;

  const example = document.getElementById(creative.example);
  const sections = example.querySelectorAll("dt");
  const passages = example.querySelectorAll("dd");
  proof.querySelectorAll(".folio").forEach((label, index) => {
    label.textContent = sections[index].textContent;
  });
  proof.querySelectorAll("blockquote").forEach((quote, index) => {
    const words = Array.from(passages[index].childNodes, (node) =>
      node.cloneNode(true),
    );
    quote.replaceChildren(...words);
  });
  const issue = document.createElement("b");
  issue.textContent = creative.issue;
  verdict.replaceChildren(issue, document.createElement("br"), creative.reason);
}

showExample(creative?.example ?? "case-report");
chapters.hidden = false;
toggle.hidden = false;
const reviewedMessage = verdict.cloneNode(true);
toggle.addEventListener("click", () => {
  const reviewed = toggle.getAttribute("aria-pressed") !== "true";
  toggle.setAttribute("aria-pressed", String(reviewed));
  proof.dataset.reviewed = String(reviewed);
  if (reviewed) {
    verdict.replaceChildren(...reviewedMessage.cloneNode(true).childNodes);
  } else {
    verdict.textContent = "Исходные фрагменты рукописи";
  }
});
