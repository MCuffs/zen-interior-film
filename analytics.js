// AE(ThinkingData) 수집 코드
// 프로젝트: ae-demo 103 「ms 테스트 프로젝트」
// 이름, 연락처, 문의 내용 같은 개인정보는 보내지 않는다.
(function () {
  if (!window.thinkingdata) return;
  var ta = window.thinkingdata;
  window.ta = ta;

  // 자동 접속(봇) 표시: 확실한 신호만 본다. 값이 비어 있으면 사람으로 본다.
  var ua = navigator.userAgent || "";
  var timeZone = "";
  try { timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (error) { timeZone = ""; }
  var noLanguage = !navigator.language && !(navigator.languages && navigator.languages.length);
  var autoSignal = navigator.webdriver ? "webdriver"
    : /headless|bot|crawl|spider|lighthouse|preview|dataprovider|facebookexternalhit|meta-external|scrap|monitor|python|curl|wget/i.test(ua) ? "ua"
    : (/iphone|android.*mobile/i.test(ua) && Math.max(screen.width, screen.height) >= 1600) ? "화면 크기 불일치"
    // 일반 사용자 기기는 시간대가 UTC인 경우가 드물다. 서버에서 띄운 브라우저가 주로 이 값이다.
    : /^(utc|etc\/utc|etc\/gmt|gmt)$/i.test(timeZone) ? "시간대 UTC"
    : noLanguage ? "언어 없음"
    : "";
  var host = location.hostname;

  // 시간대 구분: 국내 고객 대상 사이트라, 분석할 때 해외 시간대 접속을 따로 떼어 볼 수 있게 한다.
  // 해외 시간대라고 봇으로 단정하지는 않는다.
  var region = !timeZone ? "알 수 없음" : timeZone === "Asia/Seoul" ? "국내" : "해외";

  // 내부(운영자) 접속 표시: 주소에 ?internal=1 을 한 번 붙여 열면 이 브라우저에 기억해 두고,
  // ?internal=0 으로 열면 지운다. ?check=1 은 그 한 번만 내부로 본다.
  var isInternal = false;
  try {
    var query = new URLSearchParams(location.search);
    if (query.get("internal") === "1") localStorage.setItem("zen_internal", "1");
    if (query.get("internal") === "0") localStorage.removeItem("zen_internal");
    isInternal = localStorage.getItem("zen_internal") === "1" || query.get("check") === "1";
  } catch (error) { isInternal = false; }

  // 기기 단서: 서버에서 띄운 브라우저(AI 에이전트 등)는 실제 그래픽카드가 없어 가상 장치 이름이 나온다.
  // 개인을 식별하는 값이 아니라 기기 종류를 가늠하는 값만 본다.
  var gpuRenderer = "";
  try {
    var canvas = document.createElement("canvas");
    var gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (gl) {
      var info = gl.getExtension("WEBGL_debug_renderer_info");
      gpuRenderer = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) || "").slice(0, 120);
    } else {
      gpuRenderer = "webgl 없음";
    }
  } catch (error) { gpuRenderer = "확인 실패"; }
  var gpuVirtual = /swiftshader|llvmpipe|softpipe|basic render|software|virtualbox|vmware|parallels|mesa offscreen/i.test(gpuRenderer);

  // 행동 단서: 사람은 클릭 전에 포인터를 움직이고 스크롤을 여러 번 한다.
  var loadedAt = Date.now();
  var pointerMoves = 0, scrollCount = 0, firstInteractionSent = false;
  window.addEventListener("mousemove", function () { pointerMoves += 1; }, { passive: true });
  window.addEventListener("touchmove", function () { pointerMoves += 1; }, { passive: true });
  window.addEventListener("scroll", function () { scrollCount += 1; }, { passive: true });
  var behavior = function () {
    return { ms_since_load: Date.now() - loadedAt, pointer_moves: pointerMoves, scroll_count: scrollCount };
  };

  ta.init({
    appId: "bf3cbe2924d54178ac5f9b6fe100a98f",
    serverUrl: "https://ae-demo-receiver.thinkingai.io",
    autoTrack: { pageShow: true, pageHide: true },
    // 초기화와 동시에 나가는 자동 이벤트에도 붙도록 공통 속성을 여기서 넣는다
    superProperties: {
      site: "zen-interior-film",
      platform: window.matchMedia("(max-width: 960px)").matches ? "모바일웹" : "PC웹",
      is_automated: Boolean(autoSignal),
      auto_signal: autoSignal,
      browser_timezone: timeZone,
      timezone_region: region,
      is_internal: isInternal,
      gpu_renderer: gpuRenderer,
      gpu_virtual: gpuVirtual,
      cpu_cores: navigator.hardwareConcurrency || 0,
      device_memory_gb: navigator.deviceMemory || 0,
      max_touch_points: navigator.maxTouchPoints || 0,
      env: (host === "localhost" || host === "127.0.0.1") ? "로컬 테스트" : "운영",
    },
    showLog: false,
  });

  // 페이지 조회
  ta.quick("autoTrack");

  var track = function (name, props) {
    try {
      var merged = behavior();
      for (var key in (props || {})) merged[key] = props[key];
      ta.track(name, merged);
    } catch (error) { /* 수집 실패가 화면 동작을 막지 않게 한다 */ }
  };
  // 첫 행동: 클릭·터치·키 입력 중 가장 먼저 일어난 것을 한 번 기록한다.
  ["pointerdown", "keydown"].forEach(function (type) {
    window.addEventListener(type, function (event) {
      if (firstInteractionSent) return;
      firstInteractionSent = true;
      track("first_interaction", {
        interaction_type: type === "keydown" ? "키 입력" : (event.pointerType === "touch" ? "터치" : "클릭"),
        is_trusted: event.isTrusted !== false,
      });
    }, { capture: true, passive: true });
  });

  var sectionOf = function (el) {
    var sec = el.closest("section[id], section, header, footer, nav");
    if (!sec) return "기타";
    if (sec.id) return sec.id;
    if (sec.classList.contains("hero")) return "hero";
    if (sec.classList.contains("vows")) return "vows";
    if (sec.classList.contains("head")) return "header";
    if (sec.classList.contains("dock")) return "dock";
    if (sec.classList.contains("foot-bar")) return "footer";
    return sec.tagName.toLowerCase();
  };

  // 구역 조회: 각 구역이 화면에 처음 들어올 때 한 번
  if ("IntersectionObserver" in window) {
    var order = { hero: 1, about: 2, scope: 3, works: 4, process: 5, contact: 6 };
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var name = entry.target.id || "hero";
        track("section_view", { section: name, section_order: order[name] || 0 });
        seen.unobserve(entry.target);
      });
    }, { threshold: 0.25 });
    document.querySelectorAll(".hero, #about, #scope, #works, #process, #contact").forEach(function (el) { seen.observe(el); });
  }

  // 링크·버튼 누름: 상담 채널은 contact_click, 그 밖의 이동은 cta_click
  document.addEventListener("click", function (event) {
    var link = event.target.closest("a");
    if (!link) return;
    var href = link.getAttribute("href") || "";
    var place = sectionOf(link);
    var channel = href.indexOf("pf.kakao.com") > -1 ? "카카오톡"
      : href.indexOf("tel:") === 0 ? "전화"
      : href.indexOf("blog.naver.com") > -1 ? "네이버 블로그"
      : href.indexOf("instagram.com") > -1 ? "인스타그램" : "";
    if (channel) {
      track("contact_click", { channel: channel, click_section: place });
    } else if (href.charAt(0) === "#") {
      track("cta_click", { cta_name: link.textContent.trim().slice(0, 30), target_section: href.slice(1), click_section: place });
    } else if (href.charAt(0) === "/") {
      // 사이트 안의 다른 페이지(시공 사례 목록·글)로 이동
      track("cta_click", { cta_name: link.textContent.replace(/\s+/g, " ").trim().slice(0, 30), target_section: href, click_section: place });
    }
  });

  // 전후 비교 슬라이더: 슬라이더마다 처음 움직였을 때 한 번
  document.querySelectorAll(".cmp").forEach(function (cmp) {
    var input = cmp.querySelector("input");
    var box = cmp.closest(".case");
    var used = false;
    input.addEventListener("input", function () {
      if (used) return;
      used = true;
      var pressed = box ? box.querySelector(".pairs button[aria-pressed=true]") : null;
      track("compare_slide", {
        case_name: box ? box.querySelector("h3").textContent.replace(/\s+/g, " ").trim() : (cmp.dataset.case || "첫 화면"),
        pair_name: pressed ? pressed.textContent.trim() : (cmp.dataset.pair || "현관문"),
      });
    });
  });

  // 시공 사례 부위 선택
  document.querySelectorAll(".case").forEach(function (box) {
    var caseName = box.querySelector("h3").textContent.replace(/\s+/g, " ").trim();
    box.querySelectorAll(".pairs button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        track("case_pair_select", { case_name: caseName, pair_name: btn.textContent.trim() });
      });
    });
  });

  // 견적 문의 폼: 입력 시작, 보내기, 검증 실패
  var form = document.querySelector("#quote-form");
  if (form) {
    var started = false;
    form.addEventListener("focusin", function () {
      if (started) return;
      started = true;
      track("quote_form_start");
    });
    form.addEventListener("submit", function () {
      var data = new FormData(form);
      var scope = data.getAll("scope");
      if (!form.checkValidity()) {
        track("quote_form_invalid");
        return;
      }
      track("quote_form_submit", {
        scope_list: scope,
        scope_count: scope.length,
        has_area: Boolean(String(data.get("area") || "").trim()),
        message_length: String(data.get("message") || "").trim().length,
      });
    });
  }
})();
