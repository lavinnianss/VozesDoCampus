// IFRN Acessível — script comum a todas as páginas

const toastEl = document.querySelector(".toast");
let toastTimer;

function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2500);
}

// ---------- Animação .reveal ----------
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
            if (e.isIntersecting) {
                e.target.classList.add("show");
                io.unobserve(e.target);
            }
        });
    }, { threshold: 0.1 });
    reveals.forEach((el) => io.observe(el));
} else {
    reveals.forEach((el) => el.classList.add("show"));
}

// ---------- Painel de acessibilidade ----------
const panel = document.querySelector(".access-panel");
const accessBtn = document.querySelector(".access");
const root = document.documentElement;

let fontSize = Number(localStorage.getItem("fontSize")) || 100;
root.style.fontSize = fontSize + "%";
if (localStorage.getItem("contrast") === "1") document.body.classList.add("contrast");

accessBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    panel?.classList.toggle("open");
});

document.addEventListener("click", (e) => {
    if (panel && !panel.contains(e.target)) panel.classList.remove("open");
});

function setFont(size) {
    fontSize = Math.min(150, Math.max(80, size));
    root.style.fontSize = fontSize + "%";
    localStorage.setItem("fontSize", fontSize);
}

panel?.querySelector("[data-plus]")?.addEventListener("click", () => setFont(fontSize + 10));
panel?.querySelector("[data-minus]")?.addEventListener("click", () => setFont(fontSize - 10));

panel?.querySelector("[data-contrast]")?.addEventListener("click", () => {
    const on = document.body.classList.toggle("contrast");
    localStorage.setItem("contrast", on ? "1" : "0");
});

panel?.querySelector("[data-read]")?.addEventListener("click", () => {
    if (!("speechSynthesis" in window)) return toast("Leitura não suportada neste navegador.");
    if (speechSynthesis.speaking) return speechSynthesis.cancel();
    const fala = new SpeechSynthesisUtterance(document.querySelector("main")?.innerText || "");
    fala.lang = "pt-BR";
    speechSynthesis.speak(fala);
});

panel?.querySelector("[data-reset]")?.addEventListener("click", () => {
    setFont(100);
    document.body.classList.remove("contrast");
    localStorage.removeItem("contrast");
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    toast("Configurações restauradas.");
});

// ---------- Comentários (salvos no navegador) ----------
const form = document.querySelector(".comment-form");
const list = document.querySelector("[data-comments]");
const key = "comentarios:" + location.pathname.split("/").pop();

function load() {
    try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; }
}

function render() {
    if (!list) return;
    list.innerHTML = "";
    load().forEach((c, i) => {
        const div = document.createElement("div");
        div.className = "comment";

        const meta = document.createElement("div");
        meta.className = "meta";
        meta.textContent = (c.name || "Anônimo") + " · " + c.date;

        const body = document.createElement("div");
        body.className = "body";
        body.textContent = c.text;

        const actions = document.createElement("div");
        actions.className = "comment-actions";
        const del = document.createElement("button");
        del.type = "button";
        del.textContent = "Excluir";
        del.addEventListener("click", () => {
            const all = load();
            all.splice(i, 1);
            localStorage.setItem(key, JSON.stringify(all));
            render();
        });
        actions.append(del);

        div.append(meta, body, actions);
        list.append(div);
    });
}

form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = form.elements["text"].value.trim();
    if (!text) return;
    const all = load();
    all.unshift({
        name: form.elements["name"].value.trim(),
        text,
        date: new Date().toLocaleDateString("pt-BR"),
    });
    localStorage.setItem(key, JSON.stringify(all));
    form.reset();
    render();
    toast("Comentário publicado!");
});

render();
