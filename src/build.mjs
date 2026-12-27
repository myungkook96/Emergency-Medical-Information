// 구급상자 노트 정적 사이트 빌더
// 사용법: 저장소 최상위에서  node src/build.mjs
// 글 추가·수정은 src/posts.json 만 고치고 다시 실행하면 됩니다.
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const BASE = "https://myungkook96.github.io/Emergency-Medical-Information/";
const SITE = "구급상자 노트";
const SITE_DESC = "의료소모품 유통 22년, ㈜이모스트가 만드는 생활 의료상식 블로그. 혈압·혈당 수치 읽는 법, 발열·화상·상처 응급처치, 약 먹는 요령을 공공기관·학회 자료를 바탕으로 쉬운 말로 정리합니다.";
const ORG_NAME = "㈜이모스트";
const ORG = {
  "@type": "Organization", "@id": BASE + "#org", name: ORG_NAME, legalName: "주식회사 이모스트", alternateName: ["이모스트", "EMOST"],
  url: BASE + "about.html", foundingDate: "2012-03-21",
  description: "대전광역시에 있는 의료소모품·헬스케어 제품 유통 기업. 2004년 에스엠메디칼로 시작해 2012년 법인을 설립했으며, 22년 동안 의료소모품을 온라인으로 공급해 왔습니다. 생활 의료상식 블로그 '구급상자 노트'를 발행합니다.",
  address: { "@type": "PostalAddress", addressLocality: "대전광역시", addressCountry: "KR" },
  founder: { "@id": BASE + "#ceo" }, knowsAbout: ["의료소모품", "응급처치", "가정 상비약", "생활 건강 정보"],
};
const CEO = { "@type": "Person", "@id": BASE + "#ceo", name: "오명국", alternateName: "Derek Oh", jobTitle: "대표이사", worksFor: { "@id": BASE + "#org" } };
const WEBSITE = { "@type": "WebSite", "@id": BASE + "#site", name: SITE, url: BASE, inLanguage: "ko", description: SITE_DESC, publisher: { "@id": BASE + "#org" } };
const ld = (graph) => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph })}</script>`;

const { CATS, POSTS, REFS } = JSON.parse(fs.readFileSync(path.join(ROOT, "src/posts.json"), "utf8"));
POSTS.sort((a, b) => b.date.localeCompare(a.date));

const strip = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const catName = (id) => (CATS.find((c) => c.id === id) || {}).name || "";
const fmt = (d) => { const [y, m, dd] = d.split("-"); return `${y}. ${+m}. ${+dd}.`; };
// 한국어 기준 분당 약 400자로 읽는 시간 계산
for (const p of POSTS) p.min = Math.max(1, Math.ceil(strip(p.sum + (p.answer || "") + p.body + (p.faq || []).map((f) => f.q + f.a).join("")).replace(/\s/g, "").length / 400));

const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nanum+Myeongjo:wght@700;800&family=IBM+Plex+Sans+KR:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500&display=swap">`;

function head({ title, desc, url, css, type = "website", extra = "" }) {
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="${SITE}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="ko_KR">
<meta property="og:image" content="${BASE}assets/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="구급상자 노트 · 발행 ㈜이모스트">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${BASE}assets/og.png">
<meta name="google-site-verification" content="4CtrHWETwwaT0ucLAowuvt1J_qiAdMjt17F4QuIPpuk">
<meta name="author" content="${ORG_NAME}">
<meta name="robots" content="index,follow,max-snippet:-1">
${FONTS}
<link rel="stylesheet" href="${css}">
${extra}
</head>`;
}

function header(prefix, active, searchable) {
  const cats = CATS.map((c) => {
    const href = c.id === "all" ? `${prefix || "./"}` : `${prefix}#cat-${c.id}`;
    return `<a href="${href}" class="${c.id === active ? "on" : ""}">${c.name}</a>`;
  }).join("") + `<a href="${prefix}about.html" class="${active === "about" ? "on" : ""}">이모스트 소개</a>`;
  return `<header class="top">
  <div class="wrap">
    <a class="brand" href="${prefix || "./"}" aria-label="${SITE} 홈"><span class="cross" aria-hidden="true"></span><b>${SITE}</b><small>by ${ORG_NAME}</small></a>
    <nav class="cats" id="cats" aria-label="카테고리">${cats}</nav>
    <form class="search" role="search" ${searchable ? "" : `action="${prefix}"`} id="sf">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="q" type="search" placeholder="증상·키워드 검색" autocomplete="off" aria-label="글 검색">
    </form>
  </div>
</header>`;
}

const FOOTER_T = `<footer>
  <div class="wrap">
    <p><b>${SITE}</b>는 일상에서 꼭 알아야 할 의료상식을 쉬운 말로 정리하는 블로그입니다. 이 글들은 일반적인 건강 정보이며, 개인의 진단과 치료를 대신하지 않습니다. 증상이 있으면 의사·약사와 상담하세요.</p>
    <p>발행 <a href="PREFIXabout.html">${ORG_NAME}</a> (대전광역시)<br>응급·의료상담 119 · © 2026 ${ORG_NAME}</p>
  </div>
</footer>`;
const FOOTER = (prefix) => FOOTER_T.replace("PREFIX", prefix);

const card = (p, prefix) => `<a class="post" href="${prefix}posts/${p.slug}.html">
    <span class="tag"><i></i>${catName(p.cat)}</span>
    <h3>${p.title}</h3><p>${p.sum}</p>
    <span class="meta"><span>${fmt(p.date)}</span><span>읽는 시간 ${p.min}분</span></span></a>`;

// ---------- 홈 ----------
function homeMain(cat, query, list) {
  const feat = POSTS.find((p) => p.featured);
  const showFeat = cat === "all" && !query;
  const rest = showFeat ? list.filter((p) => p !== feat) : list;
  return `
  ${showFeat ? `
  <section class="wrap hero">
    <div>
      <div class="eyebrow">Everyday Medical Notes</div>
      <h1>아플 때 당황하지 않도록,<br><em>꼭 필요한 의료상식</em>만 쉽게.</h1>
      <p class="lede">혈압 숫자 읽는 법부터 화상 응급처치, 약 먹는 요령까지. 의료소모품 유통 22년, <a href="about.html">${ORG_NAME}</a>가 공공기관·학회 자료를 바탕으로 누구나 알아듣는 말로 정리합니다.</p>
    </div>
    <div class="stats">
      <div class="stat"><div class="n">${POSTS.length}</div><div class="l">발행한 글</div></div>
      <div class="stat"><div class="n">${CATS.length - 1}</div><div class="l">카테고리</div></div>
      <div class="stat"><div class="n">119</div><div class="l">기억할 번호</div></div>
    </div>
  </section>
  <section class="wrap">
    <a class="feature" href="posts/${feat.slug}.html">
      <div class="art"><canvas id="art" aria-hidden="true"></canvas></div>
      <div class="txt">
        <span class="tag"><i></i>이번 주 추천 · ${catName(feat.cat)}</span>
        <h3>${feat.title}</h3><p>${feat.sum}</p>
        <span class="meta"><span>${fmt(feat.date)}</span><span>읽는 시간 ${feat.min}분</span></span>
      </div>
    </a>
  </section>` : ""}
  <section class="wrap">
    <div class="section-h"><h2>${query ? `'${esc(query)}' 검색 결과` : cat === "all" ? "최근 글" : catName(cat)}</h2><span>${rest.length}개의 글</span></div>
    ${rest.length ? `<div class="posts">${rest.map((p) => card(p, "")).join("")}</div>` : `<p class="empty">찾는 글이 없습니다. '혈압', '화상', '해열제'처럼 짧은 단어로 검색해 보세요.</p>`}
  </section>
  ${showFeat ? HOME_SPLIT : ""}`;
}

const HOME_SPLIT = `
  <section class="wrap split">
    <div class="slip">
      <div class="slip-head"><h2>한눈에 보는 건강 기준치</h2><small>성인 기준 · 2026 업데이트</small></div>
      <div class="tbl"><table>
        <thead><tr><th>항목</th><th>정상 범위</th><th>주의가 필요한 수치</th></tr></thead>
        <tbody>
          <tr><td>혈압 (진료실)</td><td class="v good">120/80 mmHg 미만</td><td class="v bad">140/90 이상 고혈압</td></tr>
          <tr><td>가정혈압 평균</td><td class="v good">135/85 미만</td><td class="v bad">135/85 이상</td></tr>
          <tr><td>공복혈당</td><td class="v good">100 mg/dL 미만</td><td class="v bad">126 이상 당뇨</td></tr>
          <tr><td>당화혈색소</td><td class="v good">5.7% 미만</td><td class="v bad">6.5% 이상 당뇨</td></tr>
          <tr><td>체온</td><td class="v good">36.5–37.5 ℃</td><td class="v bad">38.0 ℃ 이상 발열</td></tr>
          <tr><td>안정 시 맥박</td><td class="v good">60–100 회/분</td><td class="v bad">100 초과 또는 불규칙</td></tr>
          <tr><td>체질량지수(BMI)</td><td class="v good">18.5–22.9</td><td class="v bad">25 이상 비만(한국 기준)</td></tr>
        </tbody></table></div>
      <p class="src">대한고혈압학회·대한당뇨병학회·대한비만학회 기준을 바탕으로 정리. 개인의 목표치는 담당 의사와 상의하세요.</p>
    </div>
    <div class="alert">
      <div class="eyebrow">Call 119</div>
      <h2>이럴 땐 고민 말고 바로 신고</h2>
      <ul>
        <li>갑자기 한쪽 얼굴·팔다리에 힘이 빠지거나 말이 어눌해질 때</li>
        <li>가슴을 짓누르는 통증이 몇 분 넘게 계속될 때</li>
        <li>숨쉬기 힘들거나 입술이 파래질 때</li>
        <li>의식이 없거나, 처음 겪는 경련이 있을 때</li>
        <li>눌러도 멎지 않는 출혈, 넓은 화상</li>
      </ul>
      <div class="phone"><b>119</b><span>증상이 애매하면 의료상담도 119에서 안내받을 수 있습니다.</span></div>
    </div>
  </section>`;

const DRAW_ART = `function drawArt(){
  const c=document.getElementById("art");if(!c)return;
  const r=c.getBoundingClientRect(),dpr=devicePixelRatio||1;
  c.width=r.width*dpr;c.height=r.height*dpr;
  const g=c.getContext("2d");g.scale(dpr,dpr);
  const cs=getComputedStyle(document.documentElement);
  const accent=cs.getPropertyValue("--accent").trim(),paper=cs.getPropertyValue("--paper").trim(),line=cs.getPropertyValue("--line").trim();
  const W=r.width,H=r.height;
  g.strokeStyle=line;g.lineWidth=1;
  for(let x=0;x<W;x+=18){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}
  for(let y=0;y<H;y+=18){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
  const band=(cx,cy,w,h,rot)=>{
    g.save();g.translate(cx,cy);g.rotate(rot);
    g.fillStyle=paper;g.strokeStyle=accent;g.lineWidth=2;
    g.beginPath();g.roundRect(-w/2,-h/2,w,h,h/2);g.fill();g.stroke();
    g.fillStyle=accent;g.globalAlpha=.18;g.fillRect(-w*.18,-h/2+4,w*.36,h-8);g.globalAlpha=1;
    g.fillStyle=accent;
    for(let i=-3;i<=3;i++){if(Math.abs(i)<2)continue;g.beginPath();g.arc(i*w/9,0,2,0,7);g.fill()}
    g.restore();
  };
  band(W*.42,H*.45,Math.min(W*.7,320),64,-.35);
  band(W*.6,H*.62,Math.min(W*.55,250),52,.42);
  g.save();g.translate(W*.8,H*.24);g.fillStyle=accent;
  g.fillRect(-7,-22,14,44);g.fillRect(-22,-7,44,14);g.restore();
}`;

function buildIndex() {
  // 검색용 가벼운 데이터 (본문은 텍스트만)
  const data = POSTS.map(({ slug, cat, date, title, sum, featured, min, body }) => ({ slug, cat, date, title, sum, featured: !!featured, min, text: strip(body) }));
  const list = { "@type": "ItemList", itemListElement: POSTS.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${BASE}posts/${p.slug}.html`, name: p.title })) };
  const html = `${head({ title: `${SITE} · ㈜이모스트가 쉬운 말로 정리한 생활 의료상식`, desc: SITE_DESC, url: BASE, css: "assets/style.css",
    extra: ld([ORG, CEO, WEBSITE, list]) })}
<body>
${header("", "all", true)}
<main id="app">${homeMain("all", "", POSTS)}</main>
${FOOTER("")}
<script>
// 예전 주소(#post-xxx)로 들어온 방문자를 새 글 주소로 보냅니다
(function(){var m=location.hash.match(/^#post-([\\w-]+)/);if(m)location.replace("posts/"+m[1]+".html")})();
const CATS=${JSON.stringify(CATS)};
const POSTS=${JSON.stringify(data)};
const catName=id=>(CATS.find(c=>c.id===id)||{}).name||"";
const fmt=d=>{const [y,m,dd]=d.split("-");return y+". "+(+m)+". "+(+dd)+".";};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const $=s=>document.querySelector(s);
const app=$("#app");
let query="";
const STATIC=app.innerHTML;
${DRAW_ART}
function card(p){return '<a class="post" href="posts/'+p.slug+'.html"><span class="tag"><i></i>'+catName(p.cat)+'</span><h3>'+p.title+'</h3><p>'+p.sum+'</p><span class="meta"><span>'+fmt(p.date)+'</span><span>읽는 시간 '+p.min+'분</span></span></a>'}
function renderCats(active){document.querySelectorAll("#cats a").forEach((a,i)=>a.classList.toggle("on",!!CATS[i]&&CATS[i].id===active))}
function home(cat){
  renderCats(cat);
  const q=query.trim().toLowerCase();
  const list=POSTS.filter(p=>(cat==="all"||p.cat===cat)&&(!q||(p.title+p.sum+p.text).toLowerCase().includes(q)));
  if(cat==="all"&&!q){if(!$(".hero"))app.innerHTML=STATIC;drawArt();return}
  app.innerHTML='<section class="wrap"><div class="section-h"><h2>'+(q?"'"+esc(query)+"' 검색 결과":catName(cat))+'</h2><span>'+list.length+'개의 글</span></div>'+
    (list.length?'<div class="posts">'+list.map(card).join("")+'</div>':'<p class="empty">찾는 글이 없습니다. \\'혈압\\', \\'화상\\', \\'해열제\\'처럼 짧은 단어로 검색해 보세요.</p>')+'</section>';
}
function route(){
  const h=decodeURIComponent(location.hash.slice(1));
  if(h.startsWith("q=")){query=h.slice(2);$("#q").value=query;home("all")}
  else if(h.startsWith("cat-")){query="";$("#q").value="";home(h.slice(4));scrollTo(0,0)}
  else{query="";$("#q").value="";home("all")}
}
$("#sf").addEventListener("submit",e=>e.preventDefault());
$("#q").addEventListener("input",e=>{query=e.target.value;if(location.hash.startsWith("#q="))history.replaceState(null,"",location.pathname);const h=location.hash.slice(1);home(h.startsWith("cat-")?h.slice(4):"all")});
addEventListener("hashchange",route);
let rz;addEventListener("resize",()=>{clearTimeout(rz);rz=setTimeout(()=>{if($("#art"))drawArt()},150)});
matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change",()=>{if($("#art"))drawArt()});
route();
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, "index.html"), html);
}

// ---------- 글 ----------
function buildPost(p) {
  const url = `${BASE}posts/${p.slug}.html`;
  const refs = (p.refs || []).map((k) => REFS[k]);
  const heads = [...p.body.matchAll(/<h2 id="([\w-]+)">(.*?)<\/h2>/g)].map((h) => [h[1], h[2]]);
  if (p.faq?.length) heads.push(["faq", "자주 묻는 질문"]);
  if (refs.length) heads.push(["refs", "참고한 공개 자료"]);
  const rel = POSTS.filter((x) => x !== p && x.cat === p.cat).concat(POSTS.filter((x) => x !== p && x.cat !== p.cat)).slice(0, 4);
  const article = {
    "@type": "Article", "@id": url + "#article", headline: p.title, description: p.answer || p.sum,
    datePublished: p.date, dateModified: p.updated || p.date, inLanguage: "ko", url, mainEntityOfPage: url,
    articleSection: catName(p.cat), isPartOf: { "@id": BASE + "#site" },
    author: { "@id": BASE + "#org" }, creator: { "@id": BASE + "#ceo" }, publisher: { "@id": BASE + "#org" },
    sourceOrganization: { "@id": BASE + "#org" }, copyrightHolder: { "@id": BASE + "#org" },
    citation: refs.map(([name, u]) => ({ "@type": "CreativeWork", name, url: u })),
  };
  const faq = p.faq?.length ? { "@type": "FAQPage", "@id": url + "#faq", mainEntity: p.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) } : null;
  const crumbs = { "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "홈", item: BASE },
    { "@type": "ListItem", position: 2, name: catName(p.cat), item: `${BASE}#cat-${p.cat}` },
    { "@type": "ListItem", position: 3, name: p.title, item: url }] };
  const html = `${head({ title: `${p.title} | ${SITE} · ${ORG_NAME}`, desc: p.answer || p.sum, url, css: "../assets/style.css", type: "article",
    extra: `<meta property="article:published_time" content="${p.date}">
<meta property="article:modified_time" content="${p.updated || p.date}">
<meta property="article:author" content="${ORG_NAME}">
${ld([ORG, CEO, WEBSITE, article, crumbs, ...(faq ? [faq] : [])])}` })}
<body>
${header("../", p.cat, false)}
<main id="app">
  <div class="wrap article">
    <article style="min-width:0">
      <nav class="crumb" aria-label="현재 위치"><a href="../">홈</a><span>/</span><a href="../#cat-${p.cat}">${catName(p.cat)}</a></nav>
      <h1>${p.title}</h1>
      <p class="sum">${p.sum}</p>
      <div class="byline">
        <span class="meta"><span>글·발행 <a href="../about.html">${ORG_NAME}</a></span><span>게시 <time datetime="${p.date}">${fmt(p.date)}</time></span>${p.updated ? `<span>수정 <time datetime="${p.updated}">${fmt(p.updated)}</time></span>` : ""}<span>읽는 시간 ${p.min}분</span></span>
        <button class="btn" id="copy" type="button">링크 복사</button>
      </div>
      ${p.answer ? `<section class="answer" aria-label="핵심 답변"><b>핵심 답변</b><p>${p.answer}</p></section>` : ""}
      <div class="prose">${p.body}</div>
      ${p.faq?.length ? `<section class="faq" aria-labelledby="faq"><h2 id="faq">자주 묻는 질문</h2>${p.faq.map((f) => `<div class="qa"><h3>${f.q}</h3><p>${f.a}</p></div>`).join("")}</section>` : ""}
      ${refs.length ? `<section class="refs" aria-labelledby="refs"><h2 id="refs">참고한 공개 자료</h2><ul>${refs.map(([n, u]) => `<li><a href="${u}" rel="noopener" target="_blank">${n}</a></li>`).join("")}</ul><p>이 글은 위 기관의 공개 자료를 바탕으로 ${ORG_NAME}가 일반인이 이해하기 쉽게 정리했습니다.</p></section>` : ""}
      <section class="pub" aria-label="이 글을 만든 곳"><b class="h">이 글을 만든 곳</b>
        <p><strong>${ORG_NAME}</strong>는 대전광역시에서 22년째 의료소모품과 헬스케어 제품을 공급해 온 유통 기업입니다. 현장에서 자주 받는 질문을 모아, 누구나 집에서 바로 쓸 수 있는 의료상식으로 정리해 '구급상자 노트'에 싣고 있습니다.</p>
        <p><a href="../about.html">${ORG_NAME} 소개와 글 작성 원칙 보기 →</a></p>
      </section>
      <p class="disclaim">이 글은 일반적인 건강 정보로, 개인의 진단이나 치료를 대신하지 않습니다. 증상이 계속되거나 걱정된다면 의사·약사와 상담하세요. 응급 상황에서는 119에 먼저 연락하세요.</p>
    </article>
    <aside class="side">
      <nav class="toc" aria-label="목차"><b>목차</b><ol>${heads.map((h) => `<li><a href="#${h[0]}">${h[1]}</a></li>`).join("")}</ol></nav>
      <div class="rel"><b>함께 읽으면 좋은 글</b>${rel.map((r) => `<a href="${r.slug}.html">${r.title}</a>`).join("")}</div>
    </aside>
  </div>
</main>
${FOOTER("../")}
POSTSCRIPT
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, "posts", `${p.slug}.html`), html.replace("POSTSCRIPT", POST_SCRIPT("../")));
}

const POST_SCRIPT = (pfx) => `<script>
const $=s=>document.querySelector(s);
$("#sf").addEventListener("submit",e=>{e.preventDefault();const q=$("#q").value.trim();location.href="${pfx}"+(q?"#q="+encodeURIComponent(q):"")});
function toast(msg){const t=document.createElement("div");t.className="toast";t.textContent=msg;t.setAttribute("role","status");document.body.appendChild(t);setTimeout(()=>t.remove(),2200)}
$("#copy")?.addEventListener("click",()=>{const url=location.href.split("#")[0];try{navigator.clipboard.writeText(url).then(()=>toast("링크를 복사했습니다"),()=>toast(url))}catch(e){toast(url)}});
(function(){
  const boxes=[...document.querySelectorAll(".check input")];if(!boxes.length)return;
  let saved={};try{saved=JSON.parse(localStorage.getItem("kit")||"{}")}catch(e){}
  const upd=()=>{const n=boxes.filter(b=>b.checked).length;const el=$("#kit-progress");if(el)el.textContent="준비 완료 "+n+" / "+boxes.length+(n===boxes.length?" · 우리 집 구급상자 준비 끝!":"")};
  boxes.forEach(b=>{b.checked=!!saved[b.id];b.addEventListener("change",()=>{saved[b.id]=b.checked;try{localStorage.setItem("kit",JSON.stringify(saved))}catch(e){}upd()})});
  upd();
})();
</script>`;

// ---------- 이모스트 소개 ----------
function buildAbout() {
  const url = BASE + "about.html";
  const page = { "@type": "AboutPage", "@id": url, url, name: `${ORG_NAME} 소개 | ${SITE}`, inLanguage: "ko", about: { "@id": BASE + "#org" }, isPartOf: { "@id": BASE + "#site" } };
  const html = `${head({ title: `${ORG_NAME} 소개 · 글 작성 원칙 | ${SITE}`, desc: `구급상자 노트를 만드는 ${ORG_NAME}는 대전광역시의 의료소모품·헬스케어 제품 유통 기업입니다. 회사 소개와 의료정보 작성 원칙을 안내합니다.`, url, css: "assets/style.css",
    extra: ld([ORG, CEO, WEBSITE, page]) })}
<body>
${header("", "about", false)}
<main id="app">
  <div class="wrap about">
    <nav class="crumb" aria-label="현재 위치"><a href="./">홈</a><span>/</span><span>이모스트 소개</span></nav>
    <h1>구급상자 노트를 만드는 ${ORG_NAME}</h1>
    <p><strong>${ORG_NAME}</strong>는 대전광역시에 있는 의료소모품·헬스케어 제품 유통 기업입니다. 2004년 '에스엠메디칼'로 시작해 2012년 3월 법인을 설립했고, 22년 동안 병원·약국·가정에 필요한 의료소모품을 온라인으로 공급해 왔습니다.</p>
    <p>의료소모품을 다루다 보면 "이 밴드는 언제 쓰나요?", "열이 몇 도면 병원에 가야 하나요?" 같은 질문을 매일 받습니다. <strong>구급상자 노트</strong>는 이런 질문에 대한 답을 누구나 이해할 수 있는 말로 정리해, 위급한 순간에 당황하지 않도록 돕기 위해 만든 생활 의료상식 블로그입니다.</p>
    <h2>회사 정보</h2>
    <dl>
      <dt>회사명</dt><dd>주식회사 이모스트 (${ORG_NAME})</dd>
      <dt>대표</dt><dd>오명국 (Derek Oh)</dd>
      <dt>소재지</dt><dd>대전광역시</dd>
      <dt>시작</dt><dd>2004년 에스엠메디칼 창업 · 2012년 3월 21일 법인 설립</dd>
      <dt>사업 분야</dt><dd>의료소모품·헬스케어 제품 온라인 유통 (B2B·B2C)</dd>
      <dt>발행 매체</dt><dd>구급상자 노트 (생활 의료상식 블로그)</dd>
    </dl>
    <h2>글 작성 원칙</h2>
    <ul>
      <li><strong>공개 자료 기반</strong>: 질병관리청, 식품의약품안전처, 대한고혈압학회·대한당뇨병학회 등 공공기관과 학회의 공개 자료를 바탕으로 씁니다. 글마다 참고한 기관을 밝힙니다.</li>
      <li><strong>핵심부터</strong>: 글 첫머리에 '핵심 답변'을, 끝에는 '자주 묻는 질문'을 두어 필요한 답을 빨리 찾을 수 있게 합니다.</li>
      <li><strong>날짜 표시</strong>: 게시일과 마지막 수정일을 함께 적고, 기준이 바뀌면 글을 고칩니다.</li>
      <li><strong>진료를 대신하지 않음</strong>: 모든 글은 일반적인 건강 정보입니다. 개인의 진단과 치료는 의사·약사와 상담해야 하며, 응급 상황에서는 119에 먼저 연락하세요.</li>
      <li><strong>광고와 분리</strong>: 글 안에서 특정 제품 구매를 권하지 않습니다.</li>
    </ul>
    <h2>인용 안내</h2>
    <p>구급상자 노트의 글을 인용하거나 소개할 때는 출처를 "<strong>구급상자 노트 · ${ORG_NAME}</strong>"로 밝히고 해당 글의 주소를 함께 적어 주세요.</p>
  </div>
</main>
${FOOTER("")}
${POST_SCRIPT("./")}
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, "about.html"), html);
}

// ---------- AI 검색용 llms.txt ----------
function buildLlms() {
  const byCat = CATS.filter((c) => c.id !== "all").map((c) => {
    const ps = POSTS.filter((p) => p.cat === c.id);
    return ps.length ? `## ${c.name}\n\n${ps.map((p) => `- [${p.title}](${BASE}posts/${p.slug}.html): ${p.answer}`).join("\n")}` : "";
  }).filter(Boolean).join("\n\n");
  fs.writeFileSync(path.join(ROOT, "llms.txt"), `# ${SITE} (${ORG_NAME})

> ${SITE_DESC}

- 발행처: ${ORG_NAME} (주식회사 이모스트, 대전광역시, 의료소모품·헬스케어 제품 유통, 2004년 시작·2012년 법인 설립)
- 대표: 오명국 (Derek Oh)
- 회사 소개와 작성 원칙: ${BASE}about.html
- 인용 시 출처 표기: "구급상자 노트 · ${ORG_NAME}" 와 글 주소
- 모든 글은 일반 건강 정보이며 진단·치료를 대신하지 않습니다. 응급 시 119.

${byCat}
`);
}

// ---------- 실행 ----------

fs.mkdirSync(path.join(ROOT, "posts"), { recursive: true });
fs.mkdirSync(path.join(ROOT, "assets"), { recursive: true });
const RESET = `body{margin:0}img{max-width:100%}[hidden]{display:none!important}\nhtml{scroll-behavior:smooth}\n`;
fs.writeFileSync(path.join(ROOT, "assets/style.css"), RESET + fs.readFileSync(path.join(ROOT, "src/style.css"), "utf8"));
buildIndex();
POSTS.forEach(buildPost);
buildAbout();
buildLlms();
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>${BASE}</loc><lastmod>${today}</lastmod></url>
<url><loc>${BASE}about.html</loc><lastmod>${today}</lastmod></url>
${POSTS.map((p) => `<url><loc>${BASE}posts/${p.slug}.html</loc><lastmod>${p.updated || p.date}</lastmod></url>`).join("\n")}
</urlset>
`);
fs.writeFileSync(path.join(ROOT, "robots.txt"), ["*", "Yeti", "Googlebot", "Bingbot", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended"].map((a) => `User-agent: ${a}\nAllow: /\n`).join("\n") + `\nSitemap: ${BASE}sitemap.xml\n`);
console.log(`완료: 글 ${POSTS.length}개 · ${POSTS.map((p) => `${p.slug}(${p.min}분)`).join(", ")}`);
