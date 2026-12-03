// 헤더: 스크롤하면 배경이 생긴다
const head = document.querySelector(".head");
const onScroll = () => head.classList.toggle("on", window.scrollY > 24);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// 비교 슬라이더: range 입력값을 경계선 위치로 쓴다
document.querySelectorAll(".cmp").forEach((cmp) => {
  const input = cmp.querySelector("input");
  const set = (v) => cmp.style.setProperty("--pos", v + "%");
  input.addEventListener("input", () => set(input.value));
  set(input.value);
});

// 히어로: 처음 한 번 경계선이 지나가며 시공 후 모습을 드러낸다
const hero = document.querySelector(".hero .cmp");
if (hero && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const input = hero.querySelector("input");
  const from = 88, to = Number(input.value), t0 = performance.now() + 500, dur = 1700;
  const ease = (t) => 1 - Math.pow(1 - t, 4);
  let touched = false;
  input.addEventListener("pointerdown", () => (touched = true), { once: true });
  hero.style.setProperty("--pos", from + "%");
  const tick = (now) => {
    if (touched) return;
    const t = Math.min(1, Math.max(0, (now - t0) / dur));
    hero.style.setProperty("--pos", from + (to - from) * ease(t) + "%");
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// 시공 사례: 부위 버튼을 누르면 사진 쌍과 설명이 바뀐다
document.querySelectorAll(".case").forEach((box) => {
  const cmp = box.querySelector(".cmp");
  const before = cmp.querySelector(".before");
  const after = cmp.querySelector(".after");
  const input = cmp.querySelector("input");
  const note = box.querySelector(".note");
  const buttons = box.querySelectorAll(".pairs button");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      // 사진이 잠깐 사라졌다가 새 사진으로 나타난다
      cmp.classList.add("swap");
      setTimeout(() => cmp.classList.remove("swap"), 320);
      before.src = "images/" + btn.dataset.b + ".jpg";
      after.src = "images/" + btn.dataset.a + ".jpg";
      before.alt = btn.textContent.trim() + " 시공 전";
      after.alt = btn.textContent.trim() + " 시공 후";
      note.textContent = btn.dataset.note || "";
      input.value = 50;
      cmp.style.setProperty("--pos", "50%");
    });
  });
});

// 견적 문의 폼: 작성 내용을 복사하고 카카오톡 채널 채팅을 연다
const KAKAO_CHAT = "https://pf.kakao.com/_YtxosX/chat";
// 화면이 앞에 있는 동안 바로 끝나는 복사. 성공 여부를 돌려준다.
const copyNow = (text) => {
  const box = document.createElement("textarea");
  box.value = text;
  box.setAttribute("readonly", "");
  box.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px;";
  document.body.appendChild(box);
  box.select();
  box.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand("copy"); } catch (error) { ok = false; }
  box.remove();
  return ok;
};
const form = document.querySelector("#quote-form");
if (form) {
  const status = form.querySelector("#q-status");
  const statusText = form.querySelector("#q-status-text");
  const copyBox = form.querySelector("#q-copy");
  const link = status.querySelector("a");
  const say = (text, isError) => {
    statusText.textContent = text;
    status.classList.toggle("err", Boolean(isError));
    copyBox.hidden = link.hidden = Boolean(isError);
    status.hidden = false;
  };
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    form.classList.add("tried");
    if (!form.checkValidity()) {
      const first = form.querySelector(":invalid:not(fieldset)");
      say("이름, 연락처, 문의 내용을 확인해 주세요.", true);
      if (first) first.focus();
      return;
    }
    const data = new FormData(form);
    const scope = data.getAll("scope").join(", ");
    const text = [
      "[견적 문의]",
      "이름: " + data.get("name").trim(),
      "연락처: " + data.get("phone").trim(),
      data.get("area").trim() ? "시공 지역: " + data.get("area").trim() : "",
      scope ? "시공 부위: " + scope : "",
      "문의 내용: " + data.get("message").trim(),
    ].filter(Boolean).join("\n");
    copyBox.value = text;
    // 카카오톡이 열리면 이 화면이 뒤로 가서 복사가 거부된다.
    // 그래서 누른 직후, 창을 열기 전에 복사를 먼저 끝낸다.
    let copied = copyNow(text);
    const pending = navigator.clipboard && navigator.clipboard.writeText
      ? navigator.clipboard.writeText(text).then(() => true, () => false)
      : Promise.resolve(false);
    const opened = window.open(KAKAO_CHAT, "_blank", "noopener");
    if (!copied) copied = await pending;
    say(
      (copied ? "문의 내용을 복사했습니다. " : "아래 내용을 길게 눌러 복사해 주세요. ") +
      "카카오톡 채팅창에 붙여넣고 사진을 함께 보내 주세요." +
      (opened === null ? " 채팅이 열리지 않으면 아래 링크를 눌러 주세요." : "")
    );
    if (!copied) { copyBox.focus(); copyBox.select(); }
  });
}

// 스크롤 모션: 화면에 들어온 요소를 순서대로 나타낸다
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.documentElement.classList.add("js");
  const groups = [
    ".vows li", ".sec-head > *", ".about .txt > *", ".scope li",
    ".case .info > *", ".process li", ".contact .side > *", ".form > *",
  ];
  const singles = [".case .note", ".steps", ".process .foot", ".process ol"];
  const images = [".about figure", ".case .view .cmp"];
  const seen = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      seen.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  groups.forEach((selector) => {
    const byParent = new Map();
    document.querySelectorAll(selector).forEach((el) => {
      const i = byParent.get(el.parentNode) || 0;
      byParent.set(el.parentNode, i + 1);
      el.style.setProperty("--d", Math.min(i * 0.09, 0.6) + "s");
      el.classList.add("rv");
      seen.observe(el);
    });
  });
  singles.forEach((selector) => document.querySelectorAll(selector).forEach((el) => {
    if (!el.matches(".process ol")) el.classList.add("rv");
    seen.observe(el);
  }));
  images.forEach((selector) => document.querySelectorAll(selector).forEach((el) => {
    el.classList.add("rv", "img");
    seen.observe(el);
  }));
}
