/* Questions that fold open: click, Enter or space */
const toggle = (question) => {
  const item = question.parentElement, answer = one(".tpl-faq-a, .faq-description-wrapper", item), open = !item.classList.contains("is-open");
  question.setAttribute("aria-expanded", open);
  if (!answer || calm) return item.classList.toggle("is-open", open);
  if (open) item.classList.add("is-open");
  const height = `${answer.scrollHeight}px`;
  answer.style.overflow = "hidden";
  answer.animate(open ? [{ height: 0 }, { height }] : [{ height }, { height: 0 }], { duration: 260, easing: "ease-out" }).onfinish = () => {
    answer.style.overflow = "";
    if (question.getAttribute("aria-expanded") === "false") item.classList.remove("is-open");
  };
};
all("[data-faq-q]").forEach((question) => {
  question.addEventListener("click", () => toggle(question));
  question.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); toggle(question); } });
});
