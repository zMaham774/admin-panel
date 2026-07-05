import { animate, stagger, inView } from "https://cdn.jsdelivr.net/npm/motion@10.18.0/+esm";
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/* ---------- Icons ---------- */
if (window.lucide) window.lucide.createIcons();
/* ---------- Theme toggle ---------- */
const root = document.documentElement;
const stored = localStorage.getItem("theme");
if (stored === "light") root.classList.replace("dark", "light");
const themeBtn = document.getElementById("theme-toggle");
const syncThemeIcons = () => {
    const isLight = root.classList.contains("light");
    themeBtn.querySelector(".icon-moon")?.classList.toggle("hidden", isLight);
    themeBtn.querySelector(".icon-sun")?.classList.toggle("hidden", !isLight);
};
syncThemeIcons();
themeBtn?.addEventListener("click", () => {
    const isLight = root.classList.toggle("light");
    root.classList.toggle("dark", !isLight);
    localStorage.setItem("theme", isLight ? "light" : "dark");
    syncThemeIcons();
    if (!reduced) {
        animate(themeBtn, { rotate: [0, 360] }, { duration: 0.6, easing: [0.16, 1, 0.3, 1] });
    }
});
/* ---------- Mount stagger ---------- */
const mountEls = document.querySelectorAll("[data-mount]");
if (!reduced) {
    animate(
        mountEls,
        { opacity: [0, 1], transform: ["translateY(12px)", "translateY(0px)"], filter: ["blur(6px)", "blur(0px)"] },
        { duration: 0.7, delay: stagger(0.06), easing: [0.16, 1, 0.3, 1] }
    );
} else {
    mountEls.forEach((el) => {
        el.style.opacity = "1";
        el.style.transform = "none";
        el.style.filter = "none";
    });
}
/* ---------- Chart ---------- */
const chart = document.getElementById("chart");
const heights = [42, 58, 34, 71, 48, 82, 39, 66, 55, 90, 61, 74];
heights.forEach((h) => {
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.height = h + "%";
    chart.appendChild(bar);
});
const drawChart = () => {
    const bars = chart.querySelectorAll(".bar");
    gsap.fromTo(
        bars,
        { scaleY: 0 },
        { scaleY: 1, duration: 1.1, ease: "expo.out", stagger: 0.05, overwrite: true }
    );
};
if (reduced) {
    chart.querySelectorAll(".bar").forEach((b) => (b.style.transform = "scaleY(1)"));
} else {
    inView(chart, () => {
        drawChart();
        return () => { };
    }, { amount: 0.3 });
}
/* ---------- Count-up KPIs ---------- */
const counters = document.querySelectorAll("[data-count]");
counters.forEach((el) => {
    const target = parseFloat(el.dataset.count);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const isFloat = target % 1 !== 0;
    const obj = { v: 0 };
    const format = (n) => {
        if (isFloat) return prefix + n.toFixed(2) + suffix;
        if (target >= 1000) {
            if (prefix === "$") return prefix + (n / 1000).toFixed(1) + "k" + suffix;
            return prefix + Math.round(n).toLocaleString() + suffix;
        }
        return prefix + Math.round(n) + suffix;
    };
    inView(el, () => {
        if (reduced) { el.textContent = format(target); return; }
        gsap.to(obj, {
            v: target,
            duration: 1.6,
            ease: "expo.out",
            onUpdate: () => { el.textContent = format(obj.v); },
        });
    }, { amount: 0.6 });
});
/* ---------- Mobile dock active pill ---------- */
const dockBtns = document.querySelectorAll("[data-dock]");
const pill = document.getElementById("dock-pill");
const movePill = (btn) => {
    if (!pill || !btn) return;
    const dockRect = btn.parentElement.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const x = btnRect.left - dockRect.left - 8; // account for p-2
    pill.style.transform = `translateX(${x}px)`;
};
const activeDock = document.querySelector("[data-dock][data-active]");
requestAnimationFrame(() => movePill(activeDock));
window.addEventListener("resize", () => {
    const a = document.querySelector("[data-dock][data-active]");
    movePill(a);
});
dockBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
        dockBtns.forEach((b) => {
            b.removeAttribute("data-active");
            b.classList.remove("text-background");
            b.classList.add("text-muted");
        });
        btn.setAttribute("data-active", "");
        btn.classList.remove("text-muted");
        btn.classList.add("text-background");
        movePill(btn);
    });
});
/* ---------- Sidebar nav active ---------- */
document.querySelectorAll("[data-nav]").forEach((link) => {
    link.addEventListener("click", (e) => {
        e.preventDefault();
        document.querySelectorAll("[data-nav]").forEach((n) => n.removeAttribute("data-active"));
        link.setAttribute("data-active", "");
    });
});
/* ---------- Cmd+K focus search ---------- */
document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.querySelector('input[type="text"]')?.focus();
    }
});