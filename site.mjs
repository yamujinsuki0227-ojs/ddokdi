import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const siteUrl = (process.env.SITE_URL || 'https://ttokdi-ai-teacher.yamujinsuki0227.chatgpt.site').replace(/\/$/, '');
const contactEndpoint = process.env.CONTACT_ENDPOINT || '';
const profileSource = path.join(root, 'assets', 'oh-jungsook-profile-transparent.png');
const logoSource = path.join(root, 'assets', 'ttokdi-logo-transparent-v2.png');
const fieldPhotoSources = ['01', '02', '03'].map(number => path.join(root, 'assets', `field-photo-${number}.jpg`));

const fieldPhotos = {
  '01': ['/assets/field-photo-01.jpg', 728, 545, '매장에서 스마트폰으로 사진을 살펴보는 교육 참여자'],
  '02': ['/assets/field-photo-02.jpg', 732, 547, '스마트폰의 AI 도구를 실습하는 교육 참여자의 손'],
  '03': ['/assets/field-photo-03.jpg', 809, 1001, '노트북과 스마트폰으로 AI 활용 수업에 참여하는 강의실 모습'],
};

const programSubmenu = [
  ['/programs/business-ai/', '소상공인 AI 마케팅', 'business'],
  ['/programs/senior-smartphone/', '시니어 스마트폰', 'senior'],
  ['/contact/?type=organization', '기관 맞춤 출강', 'contact'],
];

const fieldSubmenu = [
  ['/field/#business-ai', '소상공인 AI 현장'],
  ['/field/#senior-smartphone', '시니어 스마트폰 현장'],
  ['/field/#organization', '기관 맞춤 출강 현장'],
];

const pageMeta = {
  home: ['똑디쌤 오정숙 강사 | 소상공인 AI 마케팅·시니어 스마트폰 교육', '어렵던 디지털을 내 손으로 해내는 수업. 소상공인 AI 마케팅과 시니어 스마트폰 교육을 실습 중심으로 안내합니다.', '/'],
  about: ['강사 소개 | 똑디쌤 오정숙', '초보자의 속도에 맞춰 한 회차 한 결과물을 만드는 똑디쌤 오정숙 강사의 수업 철학과 전문 분야를 소개합니다.', '/about/'],
  programs: ['강의 안내 | 똑디쌤 오정숙', '소상공인 AI 마케팅, 시니어 스마트폰, 기관 맞춤형 디지털·AI 특강을 대상별로 살펴보세요.', '/programs/'],
  business: ['소상공인 AI 마케팅 강의 | 똑디쌤 오정숙', '실제 가게 자료로 홍보 글과 이미지를 만드는 소상공인 대상 AI 마케팅 실습 강의를 안내합니다.', '/programs/business-ai/'],
  senior: ['시니어 스마트폰 강의 | 똑디쌤 오정숙', '본인 스마트폰으로 생활 기능을 천천히 반복하며 익히는 시니어 스마트폰 교육을 안내합니다.', '/programs/senior-smartphone/'],
  field: ['교육 현장 | 똑디쌤 오정숙', '기관명, 일시, 대상, 목표와 결과물을 구조화해 소개할 수 있는 똑디쌤 교육 포트폴리오입니다.', '/field/'],
  reviews: ['후기·자주 묻는 질문 | 똑디쌤 오정숙', '공개 동의를 확인한 실제 후기 등록 영역과 강의 전 자주 묻는 질문을 확인하세요.', '/reviews/'],
  contact: ['강의 문의 | 똑디쌤 오정숙', '기관 출강, 소상공인 교육, 시니어 스마트폰 수업의 대상과 원하는 결과물을 알려주세요.', '/contact/'],
  sitemap: ['사이트맵 | 똑디쌤 오정숙', '똑디쌤 오정숙 강사 홈페이지의 전체 페이지와 주요 내용을 한눈에 확인하세요.', '/sitemap/'],
  notfound: ['페이지를 찾을 수 없습니다 | 똑디쌤 오정숙', '요청한 페이지를 찾을 수 없습니다. 홈이나 강의 안내에서 원하는 정보를 찾아보세요.', '/404.html'],
};

const icons = {
  store: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v10h16V10M3 10l2-6h14l2 6M8 20v-6h8v6M3 10c0 2 4 2 4 0 0 2 5 2 5 0 0 2 5 2 5 0 0 2 4 2 4 0"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 5h4M11 18h2"/></svg>',
  school: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-6 9 6-9 6-9-6Z"/><path d="M6 13v5c3 2 9 2 12 0v-5M21 10v6"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-5"/></svg>',
};

const button = (href, label, variant = 'primary') => `<a class="button ${variant}" href="${href}">${label}</a>`;

function sectionHeading(eyebrow, title, description = '') {
  return `<div class="section-heading"><div><p class="eyebrow">${eyebrow}</p><h2>${title}</h2></div>${description ? `<p>${description}</p>` : ''}</div>`;
}

function breadcrumb(items) {
  return `<nav class="breadcrumb" aria-label="현재 위치"><ol>${items.map(([label, href], index) => `<li>${href ? `<a href="${href}">${label}</a>` : `<span aria-current="page">${label}</span>`}${index < items.length - 1 ? '<span aria-hidden="true">/</span>' : ''}</li>`).join('')}</ol></nav>`;
}

function programCard({ tone = '', tag, title, description, href, link = '자세히 보기' }) {
  return `<article class="program-card"><div class="program-art ${tone}"><span class="tag">${tag}</span><h3>${title}</h3></div><div class="program-copy"><p>${description}</p><a class="text-link" href="${href}">${link}<span aria-hidden="true">＋</span></a></div></article>`;
}

function caseCard({ tag, title, description, number, id = '' }) {
  const [src, width, height, alt] = fieldPhotos[number];
  return `<article class="case-card"${id ? ` id="${id}"` : ''}><div class="case-image photo-${number}"><img src="${src}" width="${width}" height="${height}" alt="${alt}" loading="lazy" decoding="async"><span class="case-photo-label">현장 사진 ${number}</span></div><div class="case-copy"><span class="tag">${tag}</span><h3>${title}</h3><p>${description}</p><dl class="case-meta"><div><dt>기관명</dt><dd>확인 후 입력</dd></div><div><dt>일시·대상</dt><dd>확인 후 입력</dd></div><div><dt>목표·결과물</dt><dd>확인 후 입력</dd></div></dl></div></article>`;
}

function ctaSection(title, description, href = '/contact/', label = '강의 문의하기') {
  return `<section class="cta-section"><div class="wrap cta-inner"><div><p class="eyebrow">NEXT STEP</p><h2>${title}</h2><p>${description}</p></div>${button(href, label, 'dark')}</div></section>`;
}

function faqAccordion(items) {
  return `<div class="faq-list">${items.map(([question, answer], i) => `<details${i === 0 ? ' open' : ''}><summary>${question}</summary><div class="faq-answer"><p>${answer}</p></div></details>`).join('')}</div>`;
}

function reviewCard({ quote, author, context, course }) {
  return `<article class="review-card"><div class="review-rating"><span aria-hidden="true">★★★★★</span><span class="visually-hidden">별점 5점 만점에 5점</span></div><blockquote><p>${quote}</p></blockquote><div class="review-author"><span class="review-avatar" aria-hidden="true">${author.charAt(0)}</span><div><strong>${author} <small>${context}</small></strong><span>${course}</span></div></div></article>`;
}

function dropdownNav({ id, href, label, active, activeKeys, items }) {
  const current = activeKeys.includes(active);
  const links = items.map(([itemHref, itemLabel, itemKey]) => `<a href="${itemHref}"${itemKey && active === itemKey ? ' aria-current="page"' : ''}>${itemLabel}</a>`).join('');
  return `<div class="nav-group${current ? ' current' : ''}" data-submenu><div class="nav-parent-row"><a href="${href}"${current ? ' aria-current="page"' : ''}>${label}</a><button class="submenu-toggle" type="button" aria-expanded="false" aria-controls="${id}" aria-haspopup="true"><span class="visually-hidden">${label} 하위 메뉴</span><span class="submenu-chevron" aria-hidden="true"></span></button></div><div class="submenu" id="${id}">${links}</div></div>`;
}

function header(active) {
  const nav = `<a href="/"${active === 'home' ? ' aria-current="page"' : ''}>홈</a><a href="/about/"${active === 'about' ? ' aria-current="page"' : ''}>강사 소개</a>${dropdownNav({ id: 'submenu-programs', href: '/programs/', label: '강의 안내', active, activeKeys: ['programs', 'business', 'senior'], items: programSubmenu })}${dropdownNav({ id: 'submenu-field', href: '/field/', label: '교육 현장', active, activeKeys: ['field'], items: fieldSubmenu })}<a href="/reviews/"${active === 'reviews' ? ' aria-current="page"' : ''}>후기·FAQ</a>`;
  return `<div class="topbar">설명 5분, 따라하기 25분. <strong>오늘 한 가지를 내 것으로 만드는 수업</strong></div>
  <header class="site-header"><div class="header-inner wrap"><a class="logo" href="/" aria-label="똑디쌤 오정숙 강사 홈페이지"><span class="logo-image-frame"><img class="logo-image" src="/assets/ttokdi-logo.png" width="1309" height="1202" alt=""></span><span class="brand-instructor">오정숙 강사</span></a><button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-navigation"><span class="menu-label">메뉴</span><span class="menu-icon" aria-hidden="true"></span></button><nav class="site-nav" id="site-navigation" aria-label="주 메뉴">${nav}<a class="nav-contact" href="/contact/"${active === 'contact' ? ' aria-current="page"' : ''}>강의 문의</a></nav></div></header>`;
}

function footer() {
  return `<footer class="site-footer"><div class="wrap footer-grid"><div><a class="logo footer-logo" href="/" aria-label="똑디쌤 오정숙 강사 홈페이지"><span class="logo-image-frame"><img class="logo-image" src="/assets/ttokdi-logo.png" width="1309" height="1202" alt=""></span><span class="brand-instructor">오정숙 강사</span></a><p>AI 활용 교육 · 시니어 스마트폰 · 기관 출강</p></div><nav aria-label="하단 메뉴"><a href="/about/">강사 소개</a><a href="/programs/">강의 안내</a><a href="/field/">교육 현장</a><a href="/reviews/">후기·FAQ</a><a href="/contact/">문의</a><a href="/sitemap/">사이트맵</a></nav><div class="footer-note"><p>연락처와 공식 채널은 확인 후 공개합니다.</p><p>© 2026 똑디쌤 오정숙 강사</p></div></div></footer>`;
}

function layout(active, content, options = {}) {
  const [title, description, route] = pageMeta[active];
  const canonical = `${siteUrl}${route}`;
  const noindex = options.noindex ? '<meta name="robots" content="noindex,follow">' : '<meta name="robots" content="index,follow">';
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#132a20"><meta name="description" content="${description}">${noindex}<title>${title}</title><link rel="canonical" href="${canonical}"><meta property="og:locale" content="ko_KR"><meta property="og:type" content="website"><meta property="og:site_name" content="똑디쌤 오정숙 강사"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${siteUrl}/assets/oh-jungsook-profile.png"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/assets/ttokdi-logo.png" type="image/png"><link rel="stylesheet" href="/assets/site.css"><script src="/assets/site.js" defer></script></head><body data-page="${active}"><a class="skip-link" href="#main">본문 바로가기</a>${header(active)}<main id="main">${content}</main>${footer()}</body></html>`;
}

const home = layout('home', `
<section class="hero"><div class="wrap hero-grid"><div class="hero-copy"><p class="eyebrow light">소상공인 AI 마케팅 · 시니어 스마트폰 교육</p><h1>어렵던 디지털을<br><em>내 손으로 해내는</em><br>수업</h1><p class="lead">가게 홍보 글 한 편, 스마트폰 기능 한 가지. 똑디쌤과 함께 직접 해보고 수업이 끝난 뒤에도 혼자 쓸 수 있게 배웁니다.</p><div class="hero-actions">${button('/programs/', '내게 맞는 강의 보기', 'lime')}${button('/contact/', '기관 출강 문의', 'outline-light')}</div><ul class="hero-points"><li>초보자 눈높이</li><li>본인 기기로 실습</li><li>한 회차 한 결과물</li></ul></div><div class="portrait-card"><div class="portrait-halo" aria-hidden="true"></div><img src="/assets/oh-jungsook-profile.png" width="1024" height="1536" alt="똑디쌤 오정숙 강사 프로필 사진" fetchpriority="high"><div class="portrait-caption"><strong>오정숙 · 똑디쌤</strong><span>소상공인 AI 마케팅 · 시니어 스마트폰 교육</span></div></div></div></section>
<section class="section white"><div class="wrap">${sectionHeading('이런 분께 맞습니다', '“나도 할 수 있을까요?”에서<br>“제가 해봤어요!”까지', '도구 이름을 외우는 시간보다 오늘 바로 사용할 결과물을 만드는 시간을 늘립니다.')}<div class="card-grid three"><article class="info-card"><div class="icon-box">${icons.store}</div><h3>홍보가 막막한 사장님</h3><p>블로그·인스타에 올릴 말을 찾고, 내 가게에 맞는 AI 활용법을 직접 익힙니다.</p><a class="text-link" href="/programs/business-ai/">소상공인 강의 보기<span aria-hidden="true">＋</span></a></article><article class="info-card"><div class="icon-box">${icons.phone}</div><h3>스마트폰이 낯선 어르신</h3><p>설정부터 생활 기능까지 본인 휴대전화로 천천히 반복하며 익힙니다.</p><a class="text-link" href="/programs/senior-smartphone/">시니어 강의 보기<span aria-hidden="true">＋</span></a></article><article class="info-card"><div class="icon-box">${icons.school}</div><h3>현장형 강사가 필요한 기관</h3><p>대상과 시간, 장소에 맞춰 한 회차 한 결과물이 남도록 수업을 설계합니다.</p><a class="text-link" href="/contact/">출강 상담하기<span aria-hidden="true">＋</span></a></article></div></div></section>
<section class="section soft"><div class="wrap">${sectionHeading('대표 강의', '배우는 사람에 맞춰<br>수업을 고릅니다', '<a class="text-link heading-link" href="/programs/">강의 전체 보기<span aria-hidden="true">＋</span></a>')}<div class="card-grid three">${programCard({tag:'소상공인 · 4050',title:'우리 가게<br>AI 홍보 실습',description:'홍보 글, 이미지, 블로그·인스타 게시물까지 내 가게 자료로 만들어 봅니다.',href:'/programs/business-ai/'})}${programCard({tone:'dark',tag:'시니어 · 초급',title:'생활에 바로 쓰는<br>스마트폰',description:'글자 크기, 연락처, 알람, 캘린더 등 자주 쓰는 기능을 반복해서 익힙니다.',href:'/programs/senior-smartphone/'})}${programCard({tone:'gold',tag:'기관 · 맞춤 출강',title:'대상별<br>디지털·AI 특강',description:'교육 목표와 수강생 수준에 맞춰 시간표와 결과물을 조정합니다.',href:'/contact/',link:'맞춤 강의 문의'})}</div></div></section>
<section class="section white"><div class="wrap method-panel"><div><p class="eyebrow light">똑디쌤의 수업 방식</p><h2>설명은 짧게,<br>손으로 해보는 시간은 길게.</h2><p>한 번에 많이 알려주기보다 한 기능을 끝까지 해냅니다. 질문은 반복해도 괜찮습니다.</p>${button('/about/', '수업 철학 보기', 'lime')}</div><div class="method-steps"><p class="method-number"><strong>5</strong><span>분 설명</span><strong>25</strong><span>분 따라하기</span></p><ol><li><b>01</b> 오늘 할 한 가지를 보여드립니다.</li><li><b>02</b> 본인 폰과 내 가게 자료로 직접 해봅니다.</li><li><b>03</b> 결과물을 저장하고 혼자 다시 해봅니다.</li></ol></div></div></section>
<section class="section soft"><div class="wrap">${sectionHeading('교육 현장', '현장에서 배우고,<br>결과물로 남깁니다', '<a class="text-link heading-link" href="/field/">현장 더 보기<span aria-hidden="true">＋</span></a>')}<div class="card-grid three">${caseCard({number:'01',tag:'AI 마케팅',title:'가게 홍보 콘텐츠 만들기',description:'수업 목표와 완성 결과물 사진을 함께 소개할 자리입니다.'})}${caseCard({number:'02',tag:'시니어 교육',title:'내 폰으로 생활 기능 익히기',description:'손이 따라갈 수 있는 속도와 반복 실습을 보여줄 자리입니다.'})}${caseCard({number:'03',tag:'기관 출강',title:'대상에 맞춘 현장 강의',description:'기관명·날짜·참여 규모는 확인 후 표기합니다.'})}</div></div></section>
${ctaSection('우리 기관과 가게에는<br>어떤 수업이 맞을까요?', '대상, 인원, 원하는 결과물을 알려주시면 강의 방향을 함께 정합니다.')}`);

const about = layout('about', `
<section class="page-hero"><div class="wrap">${breadcrumb([['홈','/'],['강사 소개']])}<p class="eyebrow">ABOUT TTOKDI</p><h1>배운 것을 내일도<br>혼자 쓸 수 있도록</h1><p class="lead">똑디쌤 오정숙은 소상공인과 시니어가 디지털 도구를 자신의 일과 생활에 연결하도록 돕는 실습형 강사입니다.</p></div></section>
<section class="section white"><div class="wrap split"><figure class="profile-frame"><img src="/assets/oh-jungsook-profile.png" width="1024" height="1536" alt="똑디쌤 오정숙 강사 프로필"><figcaption>오정숙 · 똑디쌤</figcaption></figure><div><p class="eyebrow">강사 철학</p><h2>“오늘 한 가지”가<br>쌓이면 자신감이 됩니다</h2><p class="lead">어려운 용어를 줄이고, 직접 누르며 확인하는 시간을 늘립니다. 틀린 곳에서 다시 시작할 수 있도록 같은 질문을 여러 번 받아도 괜찮은 수업을 만듭니다.</p><blockquote class="quote">설명 5분, 따라하기 25분.<br>한 회차에 한 결과물.</blockquote></div></div></section>
<section class="section soft"><div class="wrap">${sectionHeading('전문 분야','두 대상, 하나의 목표','수업이 끝난 뒤 스스로 다시 해볼 수 있도록 돕습니다.')}<div class="card-grid two"><article class="info-card"><div class="icon-box">${icons.store}</div><h3>소상공인 AI·SNS 마케팅</h3><p>가게 소개, 홍보 글, 이미지, 카드뉴스와 채널 운영의 첫걸음을 실습합니다.</p></article><article class="info-card"><div class="icon-box">${icons.phone}</div><h3>시니어 스마트폰·디지털 자립</h3><p>화면 설정, 소통, 일정, 안전 등 일상에서 자주 쓰는 기능을 반복합니다.</p></article></div></div></section>
<section class="section white"><div class="wrap profile-data">${sectionHeading('프로필 정보','확인된 내용부터 차근차근 공개합니다','경력과 자격은 증빙 자료와 대조한 뒤 아래 구조에 추가합니다.')}<dl><div><dt>경력</dt><dd>확인 후 입력 예정</dd></div><div><dt>자격</dt><dd>확인 후 입력 예정</dd></div><div><dt>주요 교육 대상</dt><dd>소상공인 · 시니어 · 기관</dd></div><div><dt>문의 채널</dt><dd>운영 방식 확정 후 공개 예정</dd></div></dl></div></section>
${ctaSection('수업 대상과 목표가 정해졌다면', '참여자의 경험과 원하는 결과물을 알려주세요.', '/contact/', '강의 방향 상담하기')}`);

const programs = layout('programs', `
<section class="page-hero"><div class="wrap">${breadcrumb([['홈','/'],['강의 안내']])}<p class="eyebrow">PROGRAMS</p><h1>대상에 맞는 수업,<br>손에 남는 결과물</h1><p class="lead">강의 목적과 학습자의 경험에 따라 주제와 시간을 조정합니다. 대표 과정을 먼저 살펴보세요.</p></div></section>
<section class="section white"><div class="wrap"><div class="card-grid three">${programCard({tag:'소상공인',title:'우리 가게<br>AI 홍보 실습',description:'내 가게 자료로 홍보 글과 이미지를 만들고 게시까지 연습합니다.',href:'/programs/business-ai/'})}${programCard({tone:'dark',tag:'시니어',title:'생활 속<br>스마트폰 활용',description:'일상에서 필요한 기능 하나씩 직접 누르고 저장합니다.',href:'/programs/senior-smartphone/'})}${programCard({tone:'gold',tag:'기관 출강',title:'맞춤형<br>디지털·AI 특강',description:'대상, 인원, 시간과 장소에 맞춰 실습 중심으로 구성합니다.',href:'/contact/',link:'출강 문의'})}</div></div></section>
<section class="section soft"><div class="wrap">${sectionHeading('강의 선정 기준','문의부터 수업까지','대상과 목표를 먼저 확인하고 실습 흐름을 설계합니다.')}<ol class="flow-grid"><li><span>01</span><h3>대상 확인</h3><p>참여자의 연령과 디지털 경험, 기기 환경을 확인합니다.</p></li><li><span>02</span><h3>결과물 설정</h3><p>수업이 끝날 때 무엇을 완성할지 정합니다.</p></li><li><span>03</span><h3>실습 설계</h3><p>설명과 따라하기의 시간을 배분합니다.</p></li></ol></div></section>
${ctaSection('어떤 강의가 맞는지 고민되나요?', '대상과 인원만 알려주셔도 상담을 시작할 수 있습니다.')}`);

const business = layout('business', `
<section class="page-hero dark"><div class="wrap">${breadcrumb([['홈','/'],['강의 안내','/programs/'],['소상공인 AI 마케팅']])}<p class="eyebrow light">FOR SMALL BUSINESS</p><h1>내 가게 홍보,<br>AI와 함께 직접 만듭니다</h1><p class="lead">홍보 글을 어떻게 써야 할지 막막한 사장님을 위해, 실제 가게 자료로 콘텐츠 한 편을 완성합니다.</p><div class="hero-actions">${button('/contact/', '이 강의 문의하기', 'lime')}${button('/programs/', '강의 목록 보기', 'outline-light')}</div></div></section>
<section class="section white"><div class="wrap split"><div><p class="eyebrow">추천 대상</p><h2>시간이 부족해도<br>홍보를 시작하고 싶은 분</h2><p>AI를 처음 쓰거나 블로그·인스타 게시물을 혼자 만드는 데 시간이 오래 걸리는 소상공인에게 맞습니다.</p><ul class="check-list"><li>내 가게 소개 문장을 정리하고 싶은 분</li><li>사진과 짧은 메모로 게시물을 만들고 싶은 분</li><li>수업 후에도 혼자 반복할 방법이 필요한 분</li></ul></div><aside class="result-box"><p class="eyebrow">완성 결과물 예시</p><h3>게시할 수 있는 콘텐츠 한 편</h3><p>가게 소개 3줄 메모 → AI 홍보 글 초안 → 사진과 함께 게시할 카드뉴스 또는 게시물 1개</p><small>실제 회차·시간·비용은 기관 요청에 맞춰 협의합니다.</small></aside></div></section>
<section class="section soft"><div class="wrap">${sectionHeading('4단계 실습 커리큘럼','하나씩 만들어 봅니다','내 가게 자료를 사용해 다음에도 반복할 수 있는 흐름을 익힙니다.')}<ol class="curriculum-grid"><li><span>01</span><h3>가게 말 찾기</h3><p>고객이 궁금해할 장면과 내 가게의 장점을 3줄로 적습니다.</p></li><li><span>02</span><h3>AI에게 요청하기</h3><p>대상과 목적을 넣어 홍보 글 초안을 만듭니다.</p></li><li><span>03</span><h3>사진·이미지 고르기</h3><p>실제 상품과 현장을 보여주는 사진을 우선합니다.</p></li><li><span>04</span><h3>게시와 반복</h3><p>제목과 첫 문장을 다듬고 다음 게시물에 쓸 틀을 저장합니다.</p></li></ol></div></section>
${ctaSection('우리 가게 자료로 시작해 볼까요?', '업종, 참여 인원, 원하는 채널을 알려주시면 수업 방향을 함께 정합니다.', '/contact/', '소상공인 강의 문의')}`);

const senior = layout('senior', `
<section class="page-hero"><div class="wrap">${breadcrumb([['홈','/'],['강의 안내','/programs/'],['시니어 스마트폰']])}<p class="eyebrow">FOR SENIORS</p><h1>천천히 눌러 보고,<br>내일도 혼자 해봅니다</h1><p class="lead">본인 스마트폰으로 가장 자주 쓰는 기능 하나를 익히고, 같은 순서를 다시 따라할 수 있게 배웁니다.</p><div class="hero-actions">${button('/contact/', '이 강의 문의하기')}${button('/programs/', '강의 목록 보기', 'outline')}</div></div></section>
<section class="section white"><div class="wrap split"><div><p class="eyebrow">수업 원칙</p><h2>손이 따라갈 수 있는<br>속도로 진행합니다</h2><p>큰 글씨와 실제 화면, 짧은 설명을 사용합니다. 손떨림이나 시력 저하를 고려하고 같은 질문을 반복해도 괜찮습니다.</p><ul class="check-list"><li>설명 5분, 따라하기 25분</li><li>한 차시에 기능 하나</li><li>내 휴대전화에서 결과 확인</li></ul></div><div class="device-card"><div class="device-screen"><span>내 폰으로</span><strong>천천히,<br>한 단계씩</strong></div><p>실제 수업 현장 사진은 학습자 공개 동의를 확인한 뒤 등록합니다.</p></div></div></section>
<section class="section soft"><div class="wrap">${sectionHeading('생활 스마트폰 기능','생활에서 바로 쓰는 기능','참여자의 필요와 기기 환경에 맞춰 한 회차의 주제를 정합니다.')}<div class="card-grid three"><article class="info-card"><div class="icon-box">${icons.phone}</div><h3>보기 편하게</h3><p>글자 크기, 화면 밝기, 홈 화면 정리</p></article><article class="info-card"><div class="icon-box">${icons.clock}</div><h3>잊지 않게</h3><p>알람, 연락처, 캘린더 일정</p></article><article class="info-card"><div class="icon-box">${icons.shield}</div><h3>안전하게</h3><p>앱 권한, 수상한 문자, 공식 앱 확인</p></article></div><aside class="notice"><strong>기종이 달라도 괜찮습니다.</strong><p>다만 제조사와 운영체제에 따라 화면과 메뉴 이름이 다를 수 있습니다. 원활한 실습을 위해 참여자의 기종 구성과 운영체제 정보를 미리 확인합니다.</p></aside></div></section>
${ctaSection('참여자의 기종과 경험을 알려주세요', '수업 속도와 기능 범위를 대상에 맞춰 조정합니다.', '/contact/', '시니어 강의 문의')}`);

const field = layout('field', `
<section class="page-hero"><div class="wrap">${breadcrumb([['홈','/'],['교육 현장']])}<p class="eyebrow">FIELD NOTES</p><h1>말보다 수업 현장과<br>결과물로 보여드립니다</h1><p class="lead">수업 장면, 완성 결과물, 교육 목표를 함께 기록하는 포트폴리오 페이지입니다.</p></div></section>
<section class="section white"><div class="wrap"><div class="card-grid three">${caseCard({id:'business-ai',number:'01',tag:'소상공인 AI',title:'우리 가게 홍보물 만들기',description:'기관·일시·수업 목표·완성물로 구성할 사례 카드입니다.'})}${caseCard({id:'senior-smartphone',number:'02',tag:'시니어 스마트폰',title:'내 폰으로 생활 기능 연습',description:'학습자의 손과 화면, 수업 결과를 보여줄 사례 카드입니다.'})}${caseCard({id:'organization',number:'03',tag:'기관 출강',title:'대상별 맞춤 수업',description:'기관의 과제와 강의 설계 과정을 담을 사례 카드입니다.'})}</div><aside class="notice"><strong>공개 전 확인 원칙</strong><p>기관명·인물 사진·결과물의 사용 허락을 확인합니다. 수강생 수와 성과 수치는 원자료와 일치할 때만 표기합니다.</p></aside></div></section>
${ctaSection('비슷한 교육을 계획하고 계신가요?', '대상, 목표, 수업 환경을 알려주시면 맞춤 구성 가능 여부를 안내합니다.')}`);

const faqs = [
  ['AI를 한 번도 사용해 본 적이 없어도 되나요?', '네. 로그인과 기본 화면을 확인하는 단계부터 시작할 수 있습니다. 사전에 참여자의 기기와 경험을 알려주시면 수업 범위를 조정합니다.'],
  ['스마트폰 기종이 달라도 수업이 가능한가요?', '가능합니다. 다만 화면과 메뉴 이름이 달라질 수 있어 기종 구성과 운영체제 정보를 미리 확인합니다.'],
  ['기관 출강은 어떻게 준비하나요?', '교육 대상, 인원, 희망 날짜, 장소, 시간과 목표 결과물을 알려주세요. 그 내용을 바탕으로 강의 구성을 제안합니다.'],
  ['강의 비용과 기간은 어떻게 정하나요?', '회차, 시간, 인원, 이동 거리, 교재와 준비 범위에 따라 제안합니다. 문의 시 조건을 알려주시면 견적 기준을 안내할 수 있습니다.'],
];

const testimonials = [
  { quote: '처음엔 AI가 너무 어렵게 느껴졌는데 오정숙 선생님이 하나하나 알려주셔서 저도 할 수 있다는 자신감이 생겼어요! 지금은 매일 AI를 쓰고 있답니다', author: '김○○', context: '(50대 주부)', course: '생성형 AI 활용 교육 수강' },
  { quote: 'AI로 홍보 콘텐츠 만드는 법을 배우고 나서 인스타 반응이 완전히 달라졌어요. 혼자서도 콘텐츠를 뚝딱 만들 수 있게 됐습니다!', author: '이○○', context: '(소상공인)', course: '소상공인 AI 마케팅 교육 수강' },
  { quote: '랜딩페이지를 직접 만들어서 제 강사 브랜드를 시작할 수 있었어요. URL이 생긴 순간 정말 뿌듯했습니다', author: '박○○', context: '(예비강사)', course: '디지털 자립 & 브랜딩 교육 수강' },
  { quote: '제 업종에 맞춰서 해시태그 설정부터 피드 디자인, 릴스 기획까지 1:1 맞춤형으로 짚어주셔서 인스타를 통한 예약 문의와 방문이 정말 많이 늘었어요!', author: '최○○', context: '(공방 운영)', course: '업종별 인스타 마케팅 실전 교육 수강' },
];

const reviews = layout('reviews', `
<section class="page-hero"><div class="wrap">${breadcrumb([['홈','/'],['후기·FAQ']])}<p class="eyebrow">REVIEWS & QUESTIONS</p><h1>수업이 궁금할 때<br>먼저 살펴보세요</h1><p class="lead">수강생이 직접 경험한 변화와 강의 전 자주 묻는 질문을 확인해보세요.</p></div></section>
<section class="section white"><div class="wrap">${sectionHeading('수강 후기','직접 변화를 경험한 분들이에요','기존 공개 랜딩페이지의 후기 원문과 마스킹된 이름·수강 과정을 옮겼습니다.')}<div class="review-grid">${testimonials.map(reviewCard).join('')}</div><p class="review-source-note">이름은 기존 공개 원문의 표기대로 마스킹했습니다.</p></div></section>
<section class="section soft"><div class="wrap narrow">${sectionHeading('자주 묻는 질문','강의 전에 확인하세요','FAQ는 키보드로도 펼치고 닫을 수 있습니다.')}${faqAccordion(faqs)}</div></section>
${ctaSection('궁금한 내용이 더 있나요?', '문의 조건을 알려주시면 확인 가능한 범위에서 안내합니다.')}`);

const contact = layout('contact', `
<section class="page-hero dark"><div class="wrap">${breadcrumb([['홈','/'],['강의 문의']])}<p class="eyebrow light">CONTACT</p><h1>수업의 첫걸음,<br>필요한 이야기를 들려주세요</h1><p class="lead">기관 출강, 소상공인 교육, 시니어 스마트폰 수업 등 대상과 원하는 결과물을 알려주세요.</p></div></section>
<section class="section white"><div class="wrap contact-grid"><aside class="contact-guide"><p class="eyebrow light">문의 전 확인</p><h2>이렇게 알려주시면<br>더 구체적으로 답할 수 있어요</h2><p>강의 의뢰에 필요한 기본 정보입니다.</p><ol><li><span>01</span>기관 또는 모임의 성격</li><li><span>02</span>참여자 연령과 인원, 기기 수준</li><li><span>03</span>희망 날짜·장소·강의 시간</li><li><span>04</span>수업 후 완성하고 싶은 결과물</li></ol><p class="small">연락처와 개인정보 처리 문구는 운영 방식 확정 후 연결합니다.</p></aside><div class="form-panel"><p class="eyebrow">강의 문의</p><h2>수업 조건을 알려주세요</h2><p class="form-intro">필수 항목을 입력한 뒤 제출해 주세요. 현재 문의 전송 채널은 준비 중이며, 입력 내용은 저장되지 않습니다.</p><form id="contact-form" novalidate data-endpoint="${contactEndpoint}"><div class="field"><label for="inquiry-type">문의 유형 <span aria-hidden="true">*</span></label><select id="inquiry-type" name="inquiryType" required aria-describedby="inquiry-type-error"><option value="">선택해 주세요</option><option value="organization">기관 출강</option><option value="business">소상공인 교육</option><option value="senior">시니어 스마트폰</option><option value="other">기타</option></select><p class="field-error" id="inquiry-type-error"></p></div><div class="field"><label for="name">이름 또는 기관명 <span aria-hidden="true">*</span></label><input id="name" name="name" type="text" autocomplete="organization" required aria-describedby="name-error"><p class="field-error" id="name-error"></p></div><div class="field"><label for="contact-method">연락 방법 <span aria-hidden="true">*</span></label><input id="contact-method" name="contactMethod" type="text" autocomplete="email" placeholder="예: 이메일 주소" required aria-describedby="contact-method-hint contact-method-error"><p class="field-hint" id="contact-method-hint">회신 가능한 이메일 등 운영자가 확정한 채널을 입력하세요.</p><p class="field-error" id="contact-method-error"></p></div><div class="field"><label for="audience">참여 대상 및 인원 <span aria-hidden="true">*</span></label><input id="audience" name="audience" type="text" placeholder="예: 스마트폰 초급자 15명" required aria-describedby="audience-error"><p class="field-error" id="audience-error"></p></div><div class="field"><label for="schedule">희망 날짜와 장소 <span aria-hidden="true">*</span></label><input id="schedule" name="schedule" type="text" placeholder="예: 2027년 1월 중, 서울" required aria-describedby="schedule-error"><p class="field-error" id="schedule-error"></p></div><div class="field"><label for="message">문의 내용 <span aria-hidden="true">*</span></label><textarea id="message" name="message" rows="6" required minlength="10" aria-describedby="message-hint message-error"></textarea><p class="field-hint" id="message-hint">원하는 결과물과 수업 시간을 함께 적어 주세요.</p><p class="field-error" id="message-error"></p></div><div class="check-field"><input id="privacy" name="privacy" type="checkbox" required aria-describedby="privacy-error"><label for="privacy">문의 답변을 위한 개인정보 수집에 동의합니다. <span aria-hidden="true">*</span></label><p class="field-error" id="privacy-error"></p></div><button class="button primary" type="submit">문의 내용 확인하기</button><div class="form-status" id="form-status" role="status" aria-live="polite"></div></form></div></div></section>`);

const sitemapPage = layout('sitemap', `
<section class="page-hero"><div class="wrap">${breadcrumb([['홈','/'],['사이트맵']])}<p class="eyebrow">SITEMAP</p><h1>원하는 정보를<br>빠르게 찾아보세요</h1><p class="lead">전체 페이지의 역할과 이동 링크를 한곳에 모았습니다.</p></div></section>
<section class="section white"><div class="wrap sitemap-grid"><a href="/"><span>01</span><h2>홈</h2><p>누구를 위한 어떤 강의인지 5초 안에 확인합니다.</p></a><a href="/about/"><span>02</span><h2>강사 소개</h2><p>수업 철학과 전문 분야를 확인합니다.</p></a><a href="/programs/"><span>03</span><h2>강의 안내</h2><p>대상별 대표 강의와 선정 과정을 살펴봅니다.</p></a><a href="/programs/business-ai/"><span>04</span><h2>소상공인 AI</h2><p>추천 대상, 결과물과 4단계 실습을 봅니다.</p></a><a href="/programs/senior-smartphone/"><span>05</span><h2>시니어 스마트폰</h2><p>수업 원칙과 생활 기능을 확인합니다.</p></a><a href="/field/"><span>06</span><h2>교육 현장</h2><p>동의 확인 후 공개할 사례 구조를 봅니다.</p></a><a href="/reviews/"><span>07</span><h2>후기·FAQ</h2><p>후기 공개 원칙과 자주 묻는 질문을 확인합니다.</p></a><a href="/contact/"><span>08</span><h2>강의 문의</h2><p>필요한 정보를 준비하고 문의 양식을 작성합니다.</p></a></div></section>`);

const notfound = layout('notfound', `<section class="not-found"><div class="wrap"><p class="error-code">404</p><p class="eyebrow">PAGE NOT FOUND</p><h1>길을 잠시<br>잘못 찾으셨나 봐요</h1><p>요청한 페이지가 없거나 주소가 변경되었습니다.<br>홈에서 다시 시작하거나 강의 목록을 살펴보세요.</p><div class="hero-actions">${button('/','홈으로 가기','lime')}${button('/programs/','강의 살펴보기','outline-light')}</div></div></section>`, { noindex: true });

const pages = new Map([
  ['index.html', home],
  ['about/index.html', about],
  ['programs/index.html', programs],
  ['programs/business-ai/index.html', business],
  ['programs/senior-smartphone/index.html', senior],
  ['field/index.html', field],
  ['reviews/index.html', reviews],
  ['contact/index.html', contact],
  ['sitemap/index.html', sitemapPage],
  ['404.html', notfound],
]);

const legacyRedirects = new Map([
  ['about.html', '/about/'],
  ['classes.html', '/programs/'],
  ['contact.html', '/contact/'],
  ['resources.html', '/sitemap/'],
]);

async function writeOutput(relativePath, contents) {
  const target = path.join(dist, relativePath);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, contents, 'utf8');
}

await mkdir(path.join(dist, 'assets'), { recursive: true });
await copyFile(profileSource, path.join(dist, 'assets', 'oh-jungsook-profile.png'));
await copyFile(logoSource, path.join(dist, 'assets', 'ttokdi-logo.png'));
for (const source of fieldPhotoSources) await copyFile(source, path.join(dist, 'assets', path.basename(source)));
await copyFile(path.join(root, 'src', 'site.css'), path.join(dist, 'assets', 'site.css'));
await copyFile(path.join(root, 'src', 'site.js'), path.join(dist, 'assets', 'site.js'));

for (const [relativePath, html] of pages) await writeOutput(relativePath, html);
for (const [relativePath, destination] of legacyRedirects) {
  await writeOutput(relativePath, `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${destination}"><link rel="canonical" href="${siteUrl}${destination}"><title>페이지 이동 중 | 똑디쌤</title></head><body><p><a href="${destination}">새 페이지로 이동하기</a></p></body></html>`);
}

const indexedRoutes = Object.values(pageMeta).filter((_, index) => index < 9).map(([, , route]) => route);
await writeOutput('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexedRoutes.map(route => `  <url><loc>${siteUrl}${route}</loc></url>`).join('\n')}\n</urlset>\n`);
await writeOutput('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
console.log(`Built ${pages.size} pages for ${siteUrl}`);
