// 상담 버튼: 오른쪽 아래 버튼을 누르면 자주 묻는 내용을 안내하는 창이 열린다.
// 서버 없이 정해진 답만 보여 주고, 실제 상담은 카카오톡 채널과 전화로 넘긴다.
(function () {
  var KAKAO = "https://pf.kakao.com/_YtxosX";
  var TEL = "tel:010-2301-5131";

  // 선택지와 답. 답은 사이트에 적힌 내용만 쓴다.
  var TOPICS = [
    {
      key: "quote", label: "견적을 받고 싶어요",
      text: ["시공할 공간의 사진 몇 장을 카카오톡 채널로 보내 주세요. 사진으로 현장 상태를 확인한 뒤 견적을 안내해 드립니다.", "시공 지역, 시공 부위, 희망 일정을 함께 적어 주세요."],
      links: [{ label: "카카오톡으로 사진 보내기", href: KAKAO, blank: true, fill: true }, { label: "견적 문의 작성", href: "/#contact" }],
    },
    {
      key: "scope", label: "어디를 시공할 수 있나요",
      text: ["기존 자재를 교체하지 않고 표면에 필름을 입히는 시공입니다."],
      list: ["현관문 · 현관 공틀", "방문 · 문틀", "샤시 · 하단 벽체", "싱크대 하부장 · 아일랜드장", "붙박이장 · 신발장 틀", "밥솥장 · 걸레받이"],
      after: ["목록에 없는 부위는 사진을 보내 주시면 확인해 드립니다."],
      links: [{ label: "시공 범위 보기", href: "/#scope" }, { label: "카카오톡 상담", href: KAKAO, blank: true }],
    },
    {
      key: "area", label: "시공 지역이 궁금해요",
      text: ["서울·경기 지역에서 시공합니다.", "시공 가능 여부는 주소를 알려 주시면 확인해 드립니다."],
      links: [{ label: "카카오톡 상담", href: KAKAO, blank: true, fill: true }, { label: "전화 문의", href: TEL }],
    },
    {
      key: "process", label: "시공은 어떻게 진행되나요",
      text: ["필름을 붙이기 전 밑작업부터 진행합니다."],
      list: ["제거: 기존 필름과 들뜬 부분을 걷어냅니다", "샌딩: 표면을 평평하게 정리합니다", "퍼티: 상태가 좋지 않은 곳을 메웁니다", "2차 샌딩: 퍼티가 마른 뒤 다시 갈아냅니다", "프라이머: 먼지를 제거하고 도포합니다", "필름 래핑: 프라이머가 마른 뒤 필름을 입힙니다"],
      numbered: true,
      after: ["작업 순서와 범위는 현장 상태를 확인한 뒤 정합니다."],
      links: [{ label: "시공 과정 보기", href: "/#process" }],
    },
    {
      key: "warranty", label: "A/S는 어떻게 되나요",
      text: ["시공 후 3년 동안 무상 A/S를 제공합니다.", "밑작업부터 마감까지 사장이 직접 시공하며, 실리콘 마감은 무상으로 해 드립니다."],
      links: [{ label: "카카오톡 상담", href: KAKAO, blank: true }],
    },
    {
      key: "cases", label: "시공 사례를 보고 싶어요",
      text: ["현장별 시공 전후 사진과 밑작업 과정을 정리해 두었습니다."],
      links: [
        { label: "동탄 우남퍼스트빌 (현관문·문틀·샤시)", href: "/cases/dongtan-woonam-firstville/" },
        { label: "광교아이파크 (싱크대 부분 보수)", href: "/cases/gwanggyo-ipark-sink/" },
        { label: "시공 사례 전체", href: "/cases/" },
      ],
    },
  ];

  var track = function (name, props) {
    try { if (window.ta) window.ta.track(name, props || {}); } catch (error) { /* 수집 실패는 무시한다 */ }
  };
  var el = function (tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };

  var root = el("section", "chat");
  root.id = "chat";
  root.setAttribute("aria-label", "상담 안내");

  var toggle = el("button", "chat-btn");
  toggle.type = "button";
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", "chat-panel");
  toggle.setAttribute("aria-label", "상담 안내 열기");
  toggle.innerHTML =
    '<svg class="i-open" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 5.5h16v10.5H9.5L5.5 19.5V16H4z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 9.5h8M8 12.5h5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>' +
    '<svg class="i-close" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';

  var panel = el("div", "chat-panel");
  panel.id = "chat-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "젠 인테리어 필름 상담 안내");
  panel.hidden = true;

  var top = el("div", "chat-top");
  var title = el("div");
  title.appendChild(el("strong", "", "젠 인테리어 필름"));
  title.appendChild(el("span", "", "자주 묻는 내용을 바로 안내해 드립니다"));
  var close = el("button", "chat-x");
  close.type = "button";
  close.setAttribute("aria-label", "상담 안내 닫기");
  close.textContent = "×";
  top.appendChild(title);
  top.appendChild(close);

  var log = el("div", "chat-log");
  log.setAttribute("aria-live", "polite");

  var foot = el("div", "chat-foot");
  var kakao = el("a", "", "카카오톡 상담");
  kakao.href = KAKAO; kakao.target = "_blank"; kakao.rel = "noopener";
  var tel = el("a", "", "전화 문의");
  tel.href = TEL;
  foot.appendChild(kakao);
  foot.appendChild(tel);

  panel.appendChild(top);
  panel.appendChild(log);
  panel.appendChild(foot);
  root.appendChild(panel);
  root.appendChild(toggle);
  document.body.appendChild(root);

  var bubble = function (who) {
    var box = el("div", "chat-msg " + who);
    log.appendChild(box);
    return box;
  };
  var menu = function (skip) {
    var box = el("div", "chat-opts");
    TOPICS.forEach(function (topic) {
      if (topic.key === skip) return;
      var btn = el("button", "", topic.label);
      btn.type = "button";
      btn.addEventListener("click", function () { answer(topic, box); });
      box.appendChild(btn);
    });
    log.appendChild(box);
  };
  var scrollTo = function (node) {
    log.scrollTop = Math.max(0, node.offsetTop - 12);
  };
  var answer = function (topic, usedMenu) {
    if (usedMenu) usedMenu.remove();
    track("chat_option_select", { chat_option: topic.label });
    var mine = bubble("me");
    mine.textContent = topic.label;
    var box = bubble("bot");
    topic.text.forEach(function (line) { box.appendChild(el("p", "", line)); });
    if (topic.list) {
      var list = el(topic.numbered ? "ol" : "ul");
      topic.list.forEach(function (item) { list.appendChild(el("li", "", item)); });
      box.appendChild(list);
    }
    (topic.after || []).forEach(function (line) { box.appendChild(el("p", "", line)); });
    if (topic.links) {
      var links = el("div", "chat-links");
      topic.links.forEach(function (link) {
        var a = el("a", link.fill ? "fill" : "", link.label);
        a.href = link.href;
        if (link.blank) { a.target = "_blank"; a.rel = "noopener"; }
        // 같은 페이지 안의 구역으로 가는 링크는 창을 닫아 화면을 가리지 않게 한다
        else if (link.href.indexOf("/#") === 0) a.addEventListener("click", function () { setOpen(false); });
        links.appendChild(a);
      });
      box.appendChild(links);
    }
    var next = bubble("bot");
    next.textContent = "다른 내용도 안내해 드릴까요?";
    menu(topic.key);
    scrollTo(mine);
  };

  var started = false;
  var setOpen = function (open) {
    panel.hidden = !open;
    root.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "상담 안내 닫기" : "상담 안내 열기");
    if (!open) return;
    if (!started) {
      started = true;
      var hello = bubble("bot");
      hello.appendChild(el("p", "", "안녕하세요, 젠 인테리어 필름입니다."));
      hello.appendChild(el("p", "", "궁금한 내용을 선택해 주세요. 상담은 카카오톡 채널과 전화로 이어집니다."));
      menu();
    }
    track("chat_open");
  };
  toggle.addEventListener("click", function () { setOpen(panel.hidden); });
  close.addEventListener("click", function () { setOpen(false); toggle.focus(); });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !panel.hidden) { setOpen(false); toggle.focus(); }
  });
})();
