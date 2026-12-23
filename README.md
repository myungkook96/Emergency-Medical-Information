# 구급상자 노트

생활 의료상식 블로그 · https://myungkook96.github.io/Emergency-Medical-Information/

## 구조
- `index.html` — 홈 (글 목록이 HTML에 미리 들어 있어 검색엔진이 읽을 수 있음)
- `posts/*.html` — 글마다 하나씩 있는 정적 페이지 (제목·설명·구조화 데이터 포함)
- `assets/style.css` — 공통 디자인
- `sitemap.xml`, `robots.txt` — 검색엔진 등록용
- `src/` — 원본: `posts.json`(글 내용), `style.css`, `build.mjs`(생성기)

## 글 추가·수정
1. `src/posts.json`에서 글을 고치거나 추가합니다. 고친 글에는 `"updated":"YYYY-MM-DD"`를 넣습니다.
2. `node src/build.mjs`를 실행하면 위의 파일이 모두 다시 만들어집니다.

예전 주소(`#post-fever` 등)로 들어오면 새 주소(`posts/fever.html`)로 자동 이동합니다.
