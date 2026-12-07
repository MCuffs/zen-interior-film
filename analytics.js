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
  // 정밀 입력 단서: 사람이 직접 조작할 때와 프로그램이 조작할 때 달라지는 값들.
  // 좌표나 입력 내용 자체는 보내지 않고, 횟수·거리·간격 같은 요약값만 보낸다.
  var inp = {
    mv: 0, path: 0, maxJump: 0, lastX: null, lastY: null, lastMoveAt: 0, gapSum: 0, gapSq: 0,
    segX: null, segY: null, segPath: 0,
    wheel: 0, wheelDeltas: {}, wheelMode: -1, key: 0, touch: 0, lastInputAt: 0, scrollNoInput: 0,
    clicks: 0, downAt: 0, downUp: -1, moveGap: -1, straight: -1, sameXY: null, centerDist: -1, centerRatio: -1, trusted: null
  };
  var nowMs = function () { return (window.performance && performance.now) ? performance.now() : Date.now(); };
  var dist = function (ax, ay, bx, by) { return Math.sqrt((ax - bx) * (ax - bx) + (ay - by) * (ay - by)); };
  window.addEventListener("mousemove", function (e) {
    var t = nowMs();
    if (inp.lastX !== null) {
      var d = dist(e.clientX, e.clientY, inp.lastX, inp.lastY);
      var gap = t - inp.lastMoveAt;
      inp.path += d; inp.segPath += d; inp.gapSum += gap; inp.gapSq += gap * gap;
      if (d > inp.maxJump) inp.maxJump = d;
    } else { inp.segX = e.clientX; inp.segY = e.clientY; }
    inp.lastX = e.clientX; inp.lastY = e.clientY; inp.lastMoveAt = t; inp.lastInputAt = t; inp.mv += 1;
  }, { passive: true, capture: true });
  window.addEventListener("wheel", function (e) {
    var k = String(Math.round(Math.abs(e.deltaY)));
    inp.wheel += 1; inp.wheelDeltas[k] = (inp.wheelDeltas[k] || 0) + 1; inp.wheelMode = e.deltaMode; inp.lastInputAt = nowMs();
  }, { passive: true, capture: true });
  window.addEventListener("keydown", function () { inp.key += 1; inp.lastInputAt = nowMs(); }, { passive: true, capture: true });
  window.addEventListener("touchstart", function () { inp.touch += 1; inp.lastInputAt = nowMs(); }, { passive: true, capture: true });
  window.addEventListener("touchmove", function () { inp.lastInputAt = nowMs(); }, { passive: true, capture: true });
  // 직전 1초 안에 아무 입력도 없었는데 화면이 움직이면 프로그램이 스크롤한 것으로 센다
  window.addEventListener("scroll", function () { if (nowMs() - inp.lastInputAt > 1000) inp.scrollNoInput += 1; }, { passive: true });
  window.addEventListener("mousedown", function (e) {
    var t = nowMs();
    inp.downAt = t;
    inp.moveGap = inp.lastMoveAt ? Math.round(t - inp.lastMoveAt) : -1;
    inp.straight = (inp.segPath > 0 && inp.segX !== null) ? Math.round(100 * dist(e.clientX, e.clientY, inp.segX, inp.segY) / inp.segPath) / 100 : -1;
    inp.lastInputAt = t;
  }, { passive: true, capture: true });
  window.addEventListener("mouseup", function () { if (inp.downAt) inp.downUp = Math.round(nowMs() - inp.downAt); }, { passive: true, capture: true });
  var firstClickProfiled = false;
  window.addEventListener("click", function (e) {
    inp.clicks += 1; inp.trusted = e.isTrusted !== false;
    inp.sameXY = (e.screenX === e.clientX && e.screenY === e.clientY);
    try {
      var el = (e.target && e.target.closest) ? (e.target.closest("a,button,input,label,[role=button]") || e.target) : null;
      if (el && el.getBoundingClientRect) {
        var r = el.getBoundingClientRect();
        var half = Math.sqrt(r.width * r.width + r.height * r.height) / 2;
        inp.centerDist = Math.round(dist(e.clientX, e.clientY, r.left + r.width / 2, r.top + r.height / 2) * 10) / 10;
        inp.centerRatio = half ? Math.round(100 * inp.centerDist / half) / 100 : -1;
      }
    } catch (error) { inp.centerDist = -1; }
    inp.segX = e.clientX; inp.segY = e.clientY; inp.segPath = 0;
    if (!firstClickProfiled) { firstClickProfiled = true; setTimeout(function () { sendProfile("첫 클릭"); }, 0); }
  }, { passive: true, capture: true });

  // 페이지에 바깥 프로그램이 끼워 넣은 요소: 브라우저 확장이나 조작 도구가 남기는 흔적
  var foreignNodes = [];
  try {
    var describe = function (n) {
      return (n.tagName || "").toLowerCase() + (n.id ? "#" + n.id : "") + (typeof n.className === "string" && n.className ? "." + n.className.split(/\s+/).slice(0, 2).join(".") : "");
    };
    var watcher = new MutationObserver(function (list) {
      list.forEach(function (m) {
        Array.prototype.forEach.call(m.addedNodes, function (n) {
          if (n.nodeType === 1 && foreignNodes.length < 6) foreignNodes.push(describe(n).slice(0, 48));
        });
      });
    });
    watcher.observe(document.documentElement, { childList: true });
    if (document.body) watcher.observe(document.body, { childList: true });
  } catch (error) { foreignNodes = []; }
  var attrNames = function (el) {
    try { return Array.prototype.map.call(el.attributes, function (a) { return a.name; }).join(",").slice(0, 120); } catch (error) { return ""; }
  };

  // 원격 조작 통로(CDP)가 열려 있으면 콘솔에 넘긴 객체의 속성을 읽어 간다
  var cdpProbe = false;
  try {
    var bait = new Error("probe");
    Object.defineProperty(bait, "stack", { get: function () { cdpProbe = true; return ""; } });
    if (window.console && console.debug) console.debug(bait);
  } catch (error) { cdpProbe = false; }

  var profile = function () {
    var kinds = Object.keys(inp.wheelDeltas), top = "", topN = 0;
    kinds.forEach(function (k) { if (inp.wheelDeltas[k] > topN) { topN = inp.wheelDeltas[k]; top = k; } });
    var n = Math.max(inp.mv - 1, 0), gapAvg = n ? inp.gapSum / n : 0;
    var gapSd = n ? Math.sqrt(Math.max(inp.gapSq / n - gapAvg * gapAvg, 0)) : 0;
    var uaBrands = "";
    try { uaBrands = (navigator.userAgentData && navigator.userAgentData.brands || []).map(function (b) { return b.brand; }).join("|").slice(0, 100); } catch (error) { uaBrands = ""; }
    return {
      mouse_events: inp.mv, mouse_path_px: Math.round(inp.path), mouse_max_jump_px: Math.round(inp.maxJump),
      mouse_step_avg_px: n ? Math.round(10 * inp.path / n) / 10 : 0,
      mouse_gap_avg_ms: Math.round(gapAvg), mouse_gap_sd_ms: Math.round(gapSd),
      wheel_events: inp.wheel, wheel_delta_kinds: kinds.length, wheel_delta_top: top ? Number(top) : 0, wheel_delta_mode: inp.wheelMode,
      scroll_no_input: inp.scrollNoInput, key_events: inp.key, touch_events: inp.touch,
      click_count: inp.clicks, click_down_up_ms: inp.downUp, click_move_gap_ms: inp.moveGap, click_straightness: inp.straight,
      click_center_dist_px: inp.centerDist, click_center_ratio: inp.centerRatio,
      click_screen_same: inp.sameXY === true, click_trusted: inp.trusted !== false,
      has_focus: document.hasFocus ? document.hasFocus() : true, visibility: document.visibilityState || "",
      dpr: window.devicePixelRatio || 1, inner_w: window.innerWidth, inner_h: window.innerHeight, outer_w: window.outerWidth, outer_h: window.outerHeight,
      avail_w: screen.availWidth, avail_h: screen.availHeight, color_depth: screen.colorDepth,
      plugin_count: navigator.plugins ? navigator.plugins.length : -1, language_list: (navigator.languages || []).join(",").slice(0, 60), ua_brands: uaBrands,
      foreign_node_count: foreignNodes.length, foreign_nodes: foreignNodes.join(" "),
      html_attrs: attrNames(document.documentElement), body_attrs: document.body ? attrNames(document.body) : "",
      cdp_probe: cdpProbe
    };
  };
  var sendProfile = function () {};

  var behavior = function () {
    return {
      ms_since_load: Date.now() - loadedAt, pointer_moves: pointerMoves, scroll_count: scrollCount,
      mouse_path_px: Math.round(inp.path), click_down_up_ms: inp.downUp, click_move_gap_ms: inp.moveGap, click_center_ratio: inp.centerRatio
    };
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
  // 입력 요약: 첫 클릭 직후, 10초 경과, 페이지를 떠날 때 한 번씩 보낸다.
  var profileSent = {};
  sendProfile = function (trigger) {
    // 페이지 이탈은 탭을 오갈 때마다 생길 수 있어 세 번까지, 나머지는 한 번만 보낸다
    profileSent[trigger] = (profileSent[trigger] || 0) + 1;
    if (profileSent[trigger] > (trigger === "페이지 이탈" ? 3 : 1)) return;
    var data = profile();
    data.profile_trigger = trigger;
    track("input_profile", data);
  };
  setTimeout(function () { sendProfile("10초 경과"); }, 10000);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") sendProfile("페이지 이탈"); });
  window.addEventListener("pagehide", function () { sendProfile("페이지 이탈"); });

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
