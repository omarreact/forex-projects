/* Words of the scripts that were changed in Site Panel > Words */
const ownWords = JSON.parse(document.getElementById("glb-words")?.textContent || "{}");
const word = (text) => ownWords[text.replace(/[^A-Za-z0-9]+/g, "-")] || text;
