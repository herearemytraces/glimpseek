"use strict";
const $ = s => document.querySelector(s);
function openGuide(hash) {
  const target = document.getElementById(hash.slice(1));
  if (target?.tagName === "DETAILS") target.open = true;
}
window.addEventListener("hashchange", () => openGuide(location.hash));
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", () => openGuide(link.hash));
});
openGuide(location.hash);
let timer;
function inform(label) {
  clearTimeout(timer);
  $("#notice").textContent = label;
  timer = setTimeout(() => $("#notice").textContent = "", 3300);
}
document.querySelectorAll("[data-copy]").forEach(b => b.onclick = async () => {
  const target = b.previousElementSibling;
  try {
    await navigator.clipboard.writeText(target.textContent);
    inform("Command copied");
  } catch {
    const range = document.createRange();
    range.selectNodeContents(target);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    inform("Copy the selected command");
  }
});
