# 똑디쌤 오정숙 강사 홈페이지

소상공인 AI 마케팅과 시니어 스마트폰 교육을 소개하는 반응형 멀티 페이지 정적 사이트입니다. 기준 목업의 딥그린·라임·민트·크림 컬러와 실습 중심 메시지를 유지하면서 실제 URL, 접근성, SEO, 문의 폼 상태를 운영 수준으로 보완했습니다.

## 실행 방법

별도 패키지 설치가 필요하지 않습니다. Node.js 20 이상을 권장합니다.

```bash
npm run build
npm run dev
```

현재 환경처럼 `npm`이 없으면 다음 명령을 사용할 수 있습니다.

```bash
node src/site.mjs
node scripts/serve.mjs
```

개발 서버는 기본적으로 `http://127.0.0.1:4173`에서 열립니다. `PORT` 환경 변수로 포트를 바꿀 수 있습니다.

## 검증과 배포 빌드

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

정적 배포 폴더는 `dist/`입니다. OpenAI Sites 설정은 `.openai/hosting.json`에 있으며, 다른 정적 호스팅을 사용할 때도 `dist/`를 배포하면 됩니다.

### GitHub와 Vercel 배포

1. ZIP의 내용물을 새 GitHub 저장소 루트에 업로드합니다.
2. Vercel에서 **Add New Project**를 선택하고 해당 GitHub 저장소를 연결합니다.
3. 저장소의 `vercel.json`이 `node src/site.mjs` 빌드와 `dist` 출력 폴더를 자동으로 적용합니다.
4. 배포 후 실제 도메인을 `SITE_URL` 환경 변수로 등록하고 다시 배포하면 canonical, Open Graph URL과 sitemap 주소가 해당 도메인으로 생성됩니다.

## 페이지 URL

- `/` — 홈/랜딩
- `/about/` — 강사 소개
- `/programs/` — 전체 강의 안내
- `/programs/business-ai/` — 소상공인 AI 마케팅
- `/programs/senior-smartphone/` — 시니어 스마트폰
- `/field/` — 교육 현장
- `/reviews/` — 후기 및 FAQ
- `/contact/` — 강의 문의
- `/sitemap/` — 사이트맵
- `/404.html` — 브랜드 404

## 콘텐츠와 이미지 교체 위치

- 현재 최종 투명 로고 원본: `assets/ttokdi-logo-transparent-v2.png`
- 이전 불투명 로고 원본: `assets/ttokdi-logo-final-bg-removed.png`
- 이전 로고 원본: `assets/ttokdi-logo-final-261127.png`
- 배포용 로고: `dist/assets/ttokdi-logo.png`
- 교육 현장 사진: `assets/field-photo-01.jpg` ~ `assets/field-photo-03.jpg`
- 교육 현장 사진 배치·대체텍스트: `src/site.mjs`의 `fieldPhotos`
- 강사 사진 원본: `assets/oh-jungsook-profile.png`
- 홈페이지용 투명 배경 사진: `assets/oh-jungsook-profile-transparent.png`
- 배포용 복사본: `dist/assets/oh-jungsook-profile.png`
- 권장 비율: 세로형 2:3, 최소 832 × 1248px
- 공통 콘텐츠·페이지 데이터: `src/site.mjs`
- 공통 스타일: `src/site.css`
- 모바일 메뉴·문의 폼 상태: `src/site.js`

사진을 바꾼 뒤 `npm run build` 또는 `node src/site.mjs`를 실행하면 배포용 자산이 갱신됩니다.

## 연락처·후기·현장 사례 입력

- 연락처와 공식 채널: `src/site.mjs`의 `footer()`와 문의 페이지 안내
- 후기: `src/site.mjs`의 `reviews` 페이지 데이터
- FAQ: `src/site.mjs`의 `faqs` 배열
- 교육 사례: `src/site.mjs`의 `caseCard()` 호출부
- 경력·자격: `src/site.mjs`의 강사 소개 `profile-data` 영역

확인되지 않은 경력, 기관명, 수강생 수, 성과와 후기는 입력하지 않습니다. 사진·후기·결과물은 공개 동의를 확인한 뒤 등록합니다.

## 문의 전송 서비스 연결

현재 `CONTACT_ENDPOINT`가 없으면 폼 검증만 수행하며, 제출 시 “문의 채널 준비 중”이라고 안내하고 어떤 정보도 전송하거나 저장하지 않습니다.

빌드할 때 HTTPS 엔드포인트를 환경 변수로 전달하면 해당 주소가 정적 폼 설정에 포함됩니다.

```bash
CONTACT_ENDPOINT=https://your-endpoint.example/form npm run build
```

PowerShell 예시:

```powershell
$env:CONTACT_ENDPOINT='https://your-endpoint.example/form'
npm run build
```

엔드포인트는 JSON POST 요청을 받고 성공 시 2xx 응답을 반환해야 합니다. 개인정보 처리방침과 보유 기간을 확정한 뒤 운영 연결을 권장합니다. 개인정보와 문의 내용은 콘솔이나 저장소에 기록하지 않습니다.

## SEO 설정

페이지별 title, description, canonical, Open Graph, `sitemap.xml`, `robots.txt`가 빌드에 포함됩니다. 기본 canonical 주소는 현재 Sites 주소입니다. 다른 도메인으로 배포할 때는 `SITE_URL`을 설정하고 다시 빌드하세요.

```bash
SITE_URL=https://www.example.com npm run build
```
