#!/usr/bin/env python3
"""시공 사례 목록과 글 페이지를 만든다.

실행: python3 _tools/build_cases.py   (저장소 루트에서)
결과: cases/index.html, cases/<slug>/index.html, sitemap.xml
글을 추가하려면 아래 POSTS 에 항목을 하나 더 넣고 다시 실행한다.
"""
import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://zenfilm.co.kr"
KAKAO = "https://pf.kakao.com/_YtxosX"


def pair(before, after, label):
    return {"kind": "pair", "b": before, "a": after, "label": label}


def still(name, alt, caption):
    return {"kind": "still", "src": name, "alt": alt, "caption": caption}


POSTS = [
    {
        "slug": "dongtan-woonam-firstville",
        "date": "2026-12-03",
        "label": "Residential · 2026",
        "title": "동탄 시범다은마을 우남퍼스트빌아파트 인테리어 필름 시공 사례",
        "short": "동탄 시범다은마을 우남퍼스트빌아파트",
        "desc": "2007년 완공 구축 아파트의 현관문, 문틀 6세트, 붙박이장 틀 2세트, 샤시 9세트를 예림 HS004 크림화이트로 시공한 사례입니다. 부위별 시공 전후 사진과 밑작업 과정을 정리했습니다.",
        "lead": "짙은 우드 색상이던 현관문, 문틀, 샤시를 밝은 크림 화이트 한 가지 색상으로 맞춘 현장입니다.",
        "cover": "dt_05",
        "cover_alt": "현관과 신발장 틀 시공 후",
        "tags": ["현관문", "문틀", "샤시", "붙박이장 틀"],
        "facts": [
            ("위치", "경기도 화성시 동탄"),
            ("현장", "2007년 완공 구축 아파트"),
            ("시공 범위", "현관문·현관 공틀, 문틀 6세트, 붙박이장 틀 2세트, 샤시 9세트(하단 벽체 포함)"),
            ("필름 원단", "예림 HS004 크림화이트"),
        ],
        "naver": "https://blog.naver.com/zeninteriorfilm/224408187014",
        "sections": [
            {
                "h": "현관문: 장치 구멍을 막은 뒤 시공",
                "p": [
                    "기존 센서와 이중 잠금장치, 말발굽을 모두 교체하는 현장이었습니다. 장치를 떼어낸 자리에 남는 구멍은 퍼티로 모두 막은 뒤 필름을 시공했습니다.",
                    "현관문처럼 면적이 넓은 부위는 필름을 붙이는 작업만큼 표면을 정리하는 작업이 결과에 큰 영향을 줍니다.",
                ],
                "media": [
                    pair("dt_01", "dt_02", "현관문"),
                    still("dt_03", "현관문 퍼티 작업 중간 과정", "중간 과정. 기존 장치 구멍을 퍼티로 막은 상태입니다."),
                ],
            },
            {
                "h": "현관과 신발장 틀",
                "p": ["현관문, 신발장 틀, 현관 쪽 샤시를 같은 색상으로 맞췄습니다."],
                "media": [pair("dt_04", "dt_05", "현관 · 신발장")],
                "one": True,
            },
            {
                "h": "문틀 6세트: 새로 댄 문선 위 시공",
                "p": [
                    "안방을 제외한 바깥쪽 문틀은 기존 문틀을 철거하고 9mm 문선으로 목공 작업을 해 둔 상태였습니다. 새로 댄 문선 위에 필름을 시공했습니다.",
                ],
                "media": [
                    pair("dt_08", "dt_09", "문틀 1"),
                    pair("dt_10", "dt_11", "문틀 2"),
                    still("dt_06", "시공 전 문틀 현장", "시공 전 문틀 현장."),
                    still("dt_07", "시공 전 문틀 현장, 입구방과 거실 화장실", "시공 전 문틀 2세트(입구방, 거실 화장실)."),
                ],
            },
            {
                "h": "샤시: 거실과 방",
                "p": [
                    "샤시는 하단 벽체를 포함해 모두 9세트를 시공했습니다. 안방은 샤시와 붙박이장 틀 2세트를 함께 진행했습니다.",
                ],
                "media": [
                    pair("dt_12", "dt_13", "거실 샤시"),
                    pair("dt_14", "dt_15", "입구방 샤시"),
                    pair("dt_16", "dt_17", "방 샤시"),
                    pair("dt_18", "dt_19", "안방 샤시 · 붙박이장 틀"),
                ],
            },
            {
                "h": "샤시 하단 벽체: 폴리 퍼티와 핸디코트",
                "p": [
                    "이 현장에서 가장 신경 쓴 부위입니다. 기존 벽체 안쪽이 시멘트로 되어 있어 타카로는 충분히 고정하기 어려운 구조였습니다.",
                    "크게 흔들리는 상태는 아니었지만, 일반적인 핸디 작업만 진행하면 시간이 지나면서 크랙이 생길 가능성이 있었습니다. 이를 줄이기 위해 1차로 폴리 퍼티 작업을 하고, 표면 상태를 확인하면서 2차, 3차 핸디코트 작업을 진행했습니다.",
                ],
                "media": [still("dt_20", "샤시 하단 벽체 폴리 퍼티 작업", "하단 벽체 중간 과정. 1차 폴리 퍼티 작업입니다.")],
                "one": True,
            },
            {
                "h": "안방 베란다와 라운드 샤시",
                "p": [
                    "안방 베란다에는 일반적인 평면 샤시와 라운드 형태의 샤시가 함께 있었습니다. 라운드 샤시는 샤시 자체가 탈거되지 않는 구조여서 작업 공간과 시공 방법에 제약이 있었습니다.",
                    "샤시가 탈거되지 않는 현장은 탈거가 가능한 샤시보다 작업 난이도가 높고 작업 시간이 길어질 수 있습니다.",
                ],
                "media": [
                    pair("dt_21", "dt_22", "베란다 샤시"),
                    pair("dt_23", "dt_24", "라운드 샤시"),
                ],
            },
            {
                "h": "시공 정리",
                "p": [
                    "현관문부터 문틀, 붙박이장 틀, 샤시까지 예림 HS004 크림화이트 한 가지 색상으로 통일했습니다. 기존 자재는 그대로 두고 표면만 바꾼 시공입니다.",
                    "부위마다 필요한 밑작업은 달랐습니다. 현관문은 장치 구멍을 메우는 퍼티 작업, 샤시 하단 벽체는 크랙을 줄이기 위한 폴리 퍼티 작업을 먼저 진행한 뒤 필름을 시공했습니다.",
                ],
                "media": [],
            },
        ],
    },
    {
        "slug": "gwanggyo-ipark-sink",
        "date": "2026-12-03",
        "label": "Residential · 2026",
        "title": "광교아이파크아파트 싱크대 하부장·아일랜드장 인테리어 필름 시공 사례",
        "short": "광교아이파크아파트 싱크대 부분 보수",
        "desc": "기존 필름이 들뜨고 벗겨진 싱크대 하부장, 아일랜드장, 걸레받이, 밥솥장을 영림 PX454-2 루카화이트로 부분 보수한 사례입니다. 기존 필름 제거부터 필름 래핑까지의 과정을 정리했습니다.",
        "lead": "기존 필름이 들뜨고 벗겨진 싱크대 하부장과 아일랜드장을 밝은 화이트로 부분 보수한 현장입니다.",
        "cover": "gg_02",
        "cover_alt": "싱크대 하부장과 아일랜드장 시공 후",
        "tags": ["싱크대 하부장", "아일랜드장", "밥솥장", "부분 보수"],
        "facts": [
            ("위치", "경기도 수원시 영통구 광교"),
            ("현장", "기존 필름 들뜸·벗겨짐 부분 보수"),
            ("시공 범위", "싱크대 하부장, 아일랜드장, 싱크대 걸레받이, 밥솥장"),
            ("필름 원단", "영림 PX454-2 루카화이트"),
        ],
        "naver": "https://blog.naver.com/zeninteriorfilm/224462126408",
        "sections": [
            {
                "h": "싱크대 하부장과 아일랜드장",
                "p": [
                    "싱크대 하부장은 문의가 많은 시공 부위입니다. 공장에서 붙여 나온 기존 필름이 들뜨거나 벗겨지는 경우가 많아, 전체를 교체하기보다 문제가 있는 부분을 중심으로 부분 보수 시공을 진행하는 경우가 많습니다.",
                    "이 현장은 우드 톤이던 하부장과 아일랜드장을 영림 루카화이트로 시공했습니다.",
                ],
                "media": [pair("gg_01", "gg_02", "싱크대 하부장 · 아일랜드장")],
                "one": True,
            },
            {
                "h": "기존 필름 상태 확인과 제거",
                "p": [
                    "먼저 기존 필름이 들뜨거나 벗겨진 곳이 있는지 확인합니다. 들뜸이나 접착 불량이 확인된 부분은 최대한 제거하고, 표면 상태에 따라 아래 순서로 작업합니다.",
                ],
                "steps": [
                    "기존 필름과 들뜬 부분 제거",
                    "샌딩으로 표면 정리",
                    "표면 상태가 좋지 않은 곳은 퍼티 작업",
                    "퍼티가 마른 뒤 2차 샌딩",
                    "먼지 제거 후 프라이머 도포",
                    "프라이머가 마른 뒤 필름 래핑",
                ],
                "after": [
                    "현장마다 기존 필름의 접착 상태와 표면 손상 정도가 다릅니다. 기존 필름이 단단하게 붙어 있어 제거 작업이 필요 없는 곳도 있고, 겉으로는 멀쩡해 보여도 안쪽이 들뜬 곳도 있습니다.",
                ],
                "media": [
                    still("gg_03", "아일랜드장 기존 필름 제거", "아일랜드장의 기존 필름을 제거한 상태."),
                    still("gg_06", "하부장 필름 들뜸 상태", "시공 전 하부장. 모서리가 들떠 있습니다."),
                    still("gg_07", "하부장 필름 벗겨짐 상태", "기존 필름이 벗겨진 부분."),
                ],
                "three": True,
            },
            {
                "h": "싱크대 하부장: 손잡이 탈거 후 시공",
                "p": [
                    "기존 손잡이를 모두 탈거한 뒤 들뜬 필름을 제거했습니다. 필름 시공이 끝난 뒤 손잡이를 다시 부착하고 마감했습니다.",
                ],
                "media": [pair("gg_04", "gg_05", "싱크대 하부장")],
                "one": True,
            },
            {
                "h": "밥솥장: 5면을 감싸는 작업",
                "p": [
                    "밥솥장은 싱크대 시공 부위 중 난이도가 높은 곳입니다. 내부와 외부를 포함해 5면을 모두 필름으로 감싸야 해서 재단, 부착, 모서리 마감까지 세심한 작업이 필요합니다.",
                    "크기에 비해 작업 시간이 오래 걸리고, 작업자의 숙련도에 따라 마감 차이가 크게 나는 부위입니다.",
                ],
                "media": [pair("gg_08", "gg_09", "밥솥장")],
                "one": True,
            },
            {
                "h": "시공 정리",
                "p": [
                    "싱크대 하부장, 아일랜드장, 걸레받이, 밥솥장을 영림 PX454-2 루카화이트로 시공했습니다. 상부장과 상판은 그대로 두고 문제가 있던 하부만 바꾼 부분 보수입니다.",
                ],
                "media": [],
            },
        ],
    },
]


def esc(text):
    return html.escape(text, quote=True)


def head(title, desc, path, image, ld):
    url = SITE + path
    return f"""<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(title)} | 젠 인테리어 필름</title>
<meta name="description" content="{esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#ffffff">
<meta property="og:type" content="article">
<meta property="og:site_name" content="젠 인테리어 필름">
<meta property="og:locale" content="ko_KR">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:image" content="{SITE}/images/{image}.jpg">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=1)}
</script>
<link rel="icon" href="/images/icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Michroma&display=swap">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="/styles.css">
</head>
<body class="sub">

<header class="head">
  <div class="wrap">
    <a class="mark" href="/" aria-label="젠 인테리어 필름 처음으로"><strong>ZEN</strong><span>INTERIOR FILM</span></a>
    <nav class="nav" aria-label="주요 메뉴">
      <a href="/#about">소개</a>
      <a href="/#scope">시공 범위</a>
      <a class="keep" href="/cases/" aria-current="page">시공 사례</a>
      <a href="/#process">시공 과정</a>
      <a class="pill" href="/#contact">상담 문의</a>
    </nav>
  </div>
</header>
"""


FOOT = f"""
<footer class="foot-bar">
  <div class="wrap">
    <span class="mark"><strong>ZEN</strong><span>INTERIOR FILM</span></span>
    <span>© 2026 젠 인테리어 필름</span>
  </div>
  <div class="wrap">
    <address class="biz">
      <span>상호 젠인테리어필름</span>
      <span>대표 최지선</span>
      <span>사업자등록번호 <span class="num">456-15-02942</span></span>
      <span>주소 경기도 광명시 오리로651번길 8, 1동 9층</span>
      <span>전화 <span class="num">010-2301-5131</span></span>
    </address>
  </div>
</footer>

<nav class="dock" aria-label="빠른 상담">
  <a href="tel:010-2301-5131">전화 문의</a>
  <a href="{KAKAO}" target="_blank" rel="noopener">카카오톡 상담</a>
</nav>

<script src="/script.js"></script>
<script src="https://cdn.jsdelivr.net/npm/thinkingdata-browser@2.7.0/thinkingdata.umd.min.js"></script>
<script src="/analytics.js"></script>
<script src="/chat.js"></script>
</body>
</html>
"""


def media_html(item, post, index):
    if item["kind"] == "pair":
        label = esc(item["label"])
        return f"""        <figure>
          <div class="cmp" data-case="{esc(post['short'])}" data-pair="{label}">
            <img class="before" src="/images/{item['b']}.jpg" alt="{label} 시공 전" loading="lazy" width="900" height="1200">
            <img class="after" src="/images/{item['a']}.jpg" alt="{label} 시공 후" loading="lazy" width="900" height="1200">
            <span class="bar"></span>
            <span class="tag b">BEFORE</span><span class="tag a">AFTER</span>
            <input id="cmp-{index}" type="range" min="0" max="100" value="50" aria-label="{label} 시공 전후 비교">
          </div>
          <figcaption>{label} 시공 전후. 가운데 선을 좌우로 움직여 비교합니다.</figcaption>
        </figure>"""
    return f"""        <figure class="still">
          <img src="/images/{item['src']}.jpg" alt="{esc(item['alt'])}" loading="lazy" width="900" height="1200">
          <figcaption>{esc(item['caption'])}</figcaption>
        </figure>"""


def post_page(post, others):
    path = f"/cases/{post['slug']}/"
    images = []
    for sec in post["sections"]:
        for item in sec["media"]:
            images += [item["b"], item["a"]] if item["kind"] == "pair" else [item["src"]]
    ld = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "BlogPosting",
                "@id": SITE + path + "#post",
                "headline": post["title"],
                "description": post["desc"],
                "datePublished": post["date"],
                "dateModified": post["date"],
                "inLanguage": "ko-KR",
                "mainEntityOfPage": SITE + path,
                "image": [f"{SITE}/images/{name}.jpg" for name in [post["cover"]] + images[:5]],
                "author": {"@type": "Organization", "name": "젠 인테리어 필름", "url": SITE + "/"},
                "publisher": {"@id": SITE + "/#business"},
                "about": post["tags"],
            },
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "홈", "item": SITE + "/"},
                    {"@type": "ListItem", "position": 2, "name": "시공 사례", "item": SITE + "/cases/"},
                    {"@type": "ListItem", "position": 3, "name": post["short"], "item": SITE + path},
                ],
            },
        ],
    }
    out = [head(post["title"], post["desc"], path, post["cover"], ld)]
    facts = "\n".join(f"        <dt>{esc(k)}</dt><dd>{esc(v)}</dd>" for k, v in post["facts"])
    out.append(f"""
<main>
  <article class="post">
    <header class="page-head">
      <p class="crumb"><a href="/">홈</a><span>/</span><a href="/cases/">시공 사례</a></p>
      <p class="label">{esc(post['label'])}</p>
      <h1>{esc(post['title'])}</h1>
      <p class="lead">{esc(post['lead'])}</p>
      <dl class="facts">
{facts}
      </dl>
    </header>
""")
    index = 0
    for sec in post["sections"]:
        out.append(f"    <section>\n      <h2>{esc(sec['h'])}</h2>")
        for text in sec["p"]:
            out.append(f"      <p>{esc(text)}</p>")
        if sec.get("steps"):
            out.append('      <ol class="seq">')
            out += [f"        <li>{esc(step)}</li>" for step in sec["steps"]]
            out.append("      </ol>")
        for text in sec.get("after", []):
            out.append(f"      <p>{esc(text)}</p>")
        if sec["media"]:
            kind = " one" if sec.get("one") else " three" if sec.get("three") else ""
            out.append(f'      <div class="shots{kind}">')
            for item in sec["media"]:
                index += 1
                out.append(media_html(item, post, index))
            out.append("      </div>")
        out.append("    </section>")
    out.append(f"""
    <aside class="post-cta">
      <p class="label">Contact</p>
      <h2>비슷한 시공이 필요하시면 사진을 보내 주세요.</h2>
      <p>시공할 공간의 사진 몇 장이면 됩니다. 확인 후 견적을 안내해 드립니다.</p>
      <div class="cta">
        <a class="btn fill" href="{KAKAO}" target="_blank" rel="noopener">카카오톡으로 사진 보내기</a>
        <a class="btn" href="/#contact">견적 문의 작성</a>
      </div>
    </aside>

    <nav class="post-nav" aria-label="다른 시공 사례">
      <a href="/cases/">← 시공 사례 목록</a>""")
    for other in others:
        out.append(f'      <a href="/cases/{other["slug"]}/">{esc(other["short"])} →</a>')
    out.append(f"""      <a href="{post['naver']}" target="_blank" rel="noopener">네이버 블로그 원문 →</a>
    </nav>
  </article>
</main>
""")
    out.append(FOOT)
    return "\n".join(out)


def list_page():
    ld = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Blog",
                "@id": SITE + "/cases/#blog",
                "name": "젠 인테리어 필름 시공 사례",
                "url": SITE + "/cases/",
                "inLanguage": "ko-KR",
                "publisher": {"@id": SITE + "/#business"},
                "blogPost": [
                    {"@type": "BlogPosting", "headline": p["title"], "url": f"{SITE}/cases/{p['slug']}/", "datePublished": p["date"]}
                    for p in POSTS
                ],
            },
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "홈", "item": SITE + "/"},
                    {"@type": "ListItem", "position": 2, "name": "시공 사례", "item": SITE + "/cases/"},
                ],
            },
        ],
    }
    desc = "젠 인테리어 필름이 서울·경기에서 진행한 인테리어 필름 시공 사례입니다. 현장별 시공 범위, 필름 원단, 부위별 시공 전후 사진과 밑작업 과정을 확인할 수 있습니다."
    out = [head("인테리어 필름 시공 사례", desc, "/cases/", POSTS[0]["cover"], ld)]
    out.append("""
<main>
  <div class="wrap">
    <header class="page-head">
      <p class="crumb"><a href="/">홈</a><span>/</span><span>시공 사례</span></p>
      <p class="label">Works</p>
      <h1>시공 사례</h1>
      <p class="lead">현장별 시공 범위와 필름 원단, 부위별 시공 전후 사진, 필름을 붙이기 전 밑작업 과정을 정리했습니다.</p>
    </header>

    <div class="cards">""")
    for post in POSTS:
        tags = "".join(f"<span>{esc(tag)}</span>" for tag in post["tags"])
        facts = dict(post["facts"])
        out.append(f"""      <a class="card" href="/cases/{post['slug']}/">
        <figure><img src="/images/{post['cover']}.jpg" alt="{esc(post['cover_alt'])}" loading="lazy" width="900" height="1200"></figure>
        <p class="label">{esc(facts['위치'])}</p>
        <h2>{esc(post['title'])}</h2>
        <p>{esc(post['lead'])}</p>
        <p class="tags">{tags}</p>
      </a>""")
    out.append("""    </div>
  </div>
</main>
""")
    out.append(FOOT)
    return "\n".join(out)


def sitemap():
    def images(names):
        return "".join(f"\n    <image:image><image:loc>{SITE}/images/{n}.jpg</image:loc></image:image>" for n in names)

    urls = [f"""  <url>
    <loc>{SITE}/</loc>
    <lastmod>{POSTS[0]['date']}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
    <image:image><image:loc>{SITE}/images/logo-wall.jpg</image:loc></image:image>{images(['dt_02', 'gg_05'])}
  </url>""", f"""  <url>
    <loc>{SITE}/cases/</loc>
    <lastmod>{max(p['date'] for p in POSTS)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>"""]
    for post in POSTS:
        names = [post["cover"]]
        for sec in post["sections"]:
            for item in sec["media"]:
                if item["kind"] == "pair" and item["a"] not in names:
                    names.append(item["a"])
        urls.append(f"""  <url>
    <loc>{SITE}/cases/{post['slug']}/</loc>
    <lastmod>{post['date']}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>{images(names)}
  </url>""")
    body = "\n".join(urls)
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
{body}
</urlset>
"""


def main():
    (ROOT / "cases").mkdir(exist_ok=True)
    (ROOT / "cases" / "index.html").write_text(list_page(), encoding="utf-8")
    for post in POSTS:
        folder = ROOT / "cases" / post["slug"]
        folder.mkdir(exist_ok=True)
        others = [p for p in POSTS if p is not post]
        (folder / "index.html").write_text(post_page(post, others), encoding="utf-8")
        print("wrote", folder.relative_to(ROOT) / "index.html")
    (ROOT / "sitemap.xml").write_text(sitemap(), encoding="utf-8")
    print("wrote cases/index.html, sitemap.xml")


if __name__ == "__main__":
    main()
