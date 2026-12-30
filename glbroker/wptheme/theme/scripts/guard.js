/* Site Panel > Protection: no right-click menu. Form fields keep it, so visitors can still paste. */
document.addEventListener("contextmenu", (event) => {
  if (!event.target.closest("input, textarea, select, [contenteditable]")) event.preventDefault();
});
