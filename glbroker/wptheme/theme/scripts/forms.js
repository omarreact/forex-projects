/* Forms: checks every field, then sends to this WordPress */
all("[data-form]").forEach((form) => {
  const fields = all("input:not([name=botcheck]), select, textarea", form), button = one("[type=submit]", form), status = one("[role=status]", form), label = button.textContent;

  // A link such as /get-quote/?service=Liquidity fills in the form
  const wanted = new URLSearchParams(location.search);
  fields.forEach((field) => { if (field.tagName === "SELECT" && [...field.options].some((o) => o.value === wanted.get(field.name))) field.value = wanted.get(field.name); });

  const problem = (field) => {
    const value = field.value.trim();
    if (field.type === "checkbox") return field.required && !field.checked ? "Please tick this box to continue." : "";
    if (field.required && !value) return "This field is required.";
    if (field.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return "Enter a valid email address, like name@company.com.";
    if (field.type === "tel" && value && !/^[+()\d\s.-]{6,20}$/.test(value)) return "Enter a valid phone number.";
    return "";
  };
  const check = (field) => {
    const message = problem(field);
    document.getElementById(field.getAttribute("aria-describedby")).textContent = message;
    message ? field.setAttribute("aria-invalid", "true") : field.removeAttribute("aria-invalid");
    return !message;
  };
  const say = (state, text) => { status.className = `bf-status${state ? ` ${state === "good" ? "is-ok" : "is-bad"}` : ""}`; status.textContent = text; };

  fields.forEach((field) => {
    field.addEventListener(field.matches("select, [type=checkbox]") ? "change" : "blur", () => check(field));
    field.addEventListener("input", () => { if (field.hasAttribute("aria-invalid")) check(field); });
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    say("", "");
    const wrong = fields.filter((field) => !check(field));
    if (wrong.length) { wrong[0].focus(); return say("bad", "Please fix the highlighted fields."); }
    if (form.botcheck.checked) return; // only robots tick this hidden box
    const data = { form: form.dataset.form, page: location.pathname, wait: Math.round(performance.now()) };
    fields.forEach((field) => { if (field.type !== "checkbox") data[field.name] = field.value.trim(); else if (field.checked) data[field.name] = "Yes"; });
    button.disabled = true;
    button.textContent = "Sending...";
    try {
      const response = await fetch(form.action, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
      if (!response.ok || !(await response.json()).sent) throw new Error("not sent");
      form.reset();
      say("good", form.dataset.ok);
    } catch {
      say("bad", form.dataset.bad);
    }
    button.disabled = false;
    button.textContent = label;
  });
});
