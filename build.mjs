import { mkdir, copyFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { blogPosts, series as blogSeries } from './blog-data.mjs';
import { pageJsonLd } from './seo.mjs';

const dist = fileURLToPath(new URL('./dist/', import.meta.url));
const siteUrl = (process.env.SITE_URL || 'https://ddokdissam-ohjungsook.vercel.app').replace(/\/+$/, '');
if (siteUrl && !/^https:\/\/[^/]+$/.test(siteUrl)) throw Error('SITE_URL must be an absolute HTTPS origin, such as https://example.com');
const routes = [
  '/', '/about/', '/programs/', '/programs/business-ai/',
  '/programs/senior-smartphone/', '/programs/organization/',
  '/field/', '/reviews/', '/channels/', '/faq/', '/contact/',
  '/blog/', ...blogSeries.map(item => `/blog/${item.slug}/`),
  ...blogPosts.map(item => item.path)
];
const titles = {
  '/': '홈', '/about/': '강사 소개', '/programs/': '강의 안내',
  '/programs/business-ai/': '소상공인 AI 마케팅',
  '/programs/senior-smartphone/': '시니어 스마트폰',
  '/programs/organization/': '기관 맞춤 출강',
  '/field/': '교육 현장', '/reviews/': '후기·FAQ',
  '/channels/': '소식·채널', '/faq/': '자주 묻는 질문', '/contact/': '강의 문의'
};
titles['/blog/'] = '블로그';
for (const item of blogSeries) titles[`/blog/${item.slug}/`] = item.name;
for (const item of blogPosts) titles[item.path] = item.title;
const descriptions = {
  '/': '똑디쌤 오정숙 강사의 실습형 디지털·AI 수업. 소상공인 마케팅, 시니어 스마트폰, 기관 맞춤 출강을 살펴보세요.',
  '/about/': '오정숙 강사의 수업 철학과 디지털·AI 실습 교육 방식을 소개합니다.',
  '/programs/': '소상공인 AI 마케팅, 시니어 스마트폰, 기관 맞춤 출강 중 내게 맞는 강의를 찾아보세요.',
  '/programs/business-ai/': '내 가게 자료로 홍보 글과 이미지를 직접 만드는 소상공인 AI 마케팅 실습 강의입니다.',
  '/programs/senior-smartphone/': '내 스마트폰으로 생활에 필요한 기능을 천천히 익히고 혼자 다시 해보는 시니어 수업입니다.',
  '/programs/organization/': '교육 대상과 목표에 맞춰 시간, 기기 환경, 실습 결과물을 설계하는 기관 출강 안내입니다.',
  '/field/': '똑디쌤의 스마트폰, 컴퓨터, 디지털·AI 실습 수업 장면을 사진으로 살펴보세요.',
  '/reviews/': '기존 수강생의 원문 후기와 강의 전에 자주 묻는 질문을 확인하세요.',
  '/channels/': '똑디쌤의 네이버 블로그, 인스타그램, 쓰레드 공식 채널을 한곳에서 만나보세요.',
  '/faq/': 'AI 입문, 스마트폰 기종, 기관 출강 준비, 수업 시간과 비용에 대한 자주 묻는 질문입니다.',
  '/contact/': '강의 문의 전 교육 대상, 인원, 장소, 희망 일정과 목표를 정리해 보세요.'
};
descriptions['/blog/'] = '똑디쌤 오정숙 강사의 사장님 AI 실전, 수업 현장이야기, 시니어 스마트폰 활용 글을 오래된 순서로 만나보세요.';
for (const item of blogSeries) descriptions[`/blog/${item.slug}/`] = `똑디쌤 블로그 ${item.name} 시리즈의 오래된 글 10개를 순서대로 살펴보세요.`;
for (const item of blogPosts) descriptions[item.path] = `${item.title} — 똑디쌤 네이버 블로그 원문에서 확인한 글 소개와 원문 링크.`;
const social = {
  blog: 'https://blog.naver.com/ddokdissam_aitutor',
  instagram: 'https://www.instagram.com/ddokdissam_aitutor/',
  threads: 'https://www.threads.com/@ddokdissam_aitutor'
};
const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const relative = (from, to) => {
  const depth = from.split('/').filter(Boolean).length;
  const destination = to.replace(/^\//, '');
  return '../'.repeat(depth) + destination;
};
const link = (from, to, label, cls = '') => `<a class="${cls}" href="${relative(from,to)}">${label}</a>`;
const asset = (from, name) => relative(from, `/assets/${name}`);
const eyebrow = text => `<span class="eyebrow"><span class="eyebrow-line"></span>${text}</span>`;
const sectionHead = (kicker, title, sub = '') => `<div class="section-head">${eyebrow(kicker)}<h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>`;
const cta = (from, title = '우리에게 맞는 수업을 함께 정해볼까요?', detail = '교육 대상과 원하는 결과를 알려주시면 수업 방향을 살펴보겠습니다.') => `<section class="cta"><div class="wrap cta-inner"><div>${eyebrow('LET’S LEARN TOGETHER')}<h2>${title}</h2><p>${detail}</p></div>${link(from,'/contact/','강의 문의하기','button button-light')}</div></section>`;
const programData = [
  {path:'/programs/business-ai/',num:'01',tag:'소상공인 · 4050',title:'우리 가게 홍보를<br>AI와 함께',description:'내 가게 자료로 홍보 글과 이미지를 직접 만들고, 다음 게시물에도 쓸 수 있는 방법을 익힙니다.',theme:'card-lime',result:'홍보 게시물 한 편'},
  {path:'/programs/senior-smartphone/',num:'02',tag:'시니어 · 입문',title:'스마트폰을<br>내 손에 익히기',description:'글자 크기부터 연락처와 알람까지, 내 휴대전화로 생활에 필요한 기능을 천천히 연습합니다.',theme:'card-sky',result:'혼자 다시 해보는 한 기능'},
  {path:'/programs/organization/',num:'03',tag:'기관 · 맞춤형',title:'대상에 맞춘<br>디지털·AI 수업',description:'참여자의 수준과 교육 목표를 확인하고, 시간과 장소에 맞는 실습형 강의를 구성합니다.',theme:'card-peach',result:'기관에 맞춘 수업 설계'}
];
function programCard(from, item) { return `<article class="program-card ${item.theme}"><div class="program-visual"><span class="program-count">${item.num}</span><span class="program-orbit orbit-one"></span><span class="program-orbit orbit-two"></span><strong>${item.result}</strong></div><div class="program-copy"><p class="micro">${item.tag}</p><h3>${item.title}</h3><p>${item.description}</p>${link(from,item.path,'강의 자세히 보기','text-link')}</div></article>`; }
function fieldCard(from, n, title, text, image) { const id = {'소상공인 AI':'field-business','시니어 스마트폰':'field-senior','기관 맞춤 출강':'field-organization'}[n]; return `<article class="field-card"${id ? ` id="${id}"` : ''}><div class="field-image"><img src="${asset(from,image)}" alt="강사와 참여자가 함께 실습하는 교실" loading="lazy"><span>수업 장면</span></div><div class="field-copy"><p class="micro">${n}</p><h3>${title}</h3><p>${text}</p></div></article>`; }
function header(from) {
  const active = from.startsWith('/programs/') ? '/programs/' : from.startsWith('/blog/') ? '/blog/' : ['/reviews/','/faq/'].includes(from) ? '/reviews/' : from;
  const navLink = (path, label) => link(from, path, label, `nav-link${active === path ? ' active' : ''}`);
  const programMenu = `<details class="nav-dropdown${active === '/programs/' ? ' active' : ''}"><summary>강의 안내 <span class="chevron" aria-hidden="true"></span></summary><div class="dropdown-panel">${link(from,'/programs/','전체 강의')}${link(from,'/programs/business-ai/','소상공인 AI 마케팅')}${link(from,'/programs/senior-smartphone/','시니어 스마트폰')}${link(from,'/programs/organization/','기관 맞춤 출강')}</div></details>`;
  const fieldMenu = `<details class="nav-dropdown${active === '/field/' ? ' active' : ''}"><summary>교육 현장 <span class="chevron" aria-hidden="true"></span></summary><div class="dropdown-panel">${link(from,'/field/','교육 현장 전체')}<a href="${relative(from,'/field/')}#field-business">소상공인 수업</a><a href="${relative(from,'/field/')}#field-senior">시니어 수업</a><a href="${relative(from,'/field/')}#field-organization">기관 출강</a></div></details>`;
  const nav = `${navLink('/','홈')}${navLink('/about/','강사 소개')}${programMenu}${fieldMenu}${navLink('/blog/','블로그')}${navLink('/channels/','소식·채널')}${navLink('/reviews/','후기·FAQ')}`;
  const mobileNav = `${link(from,'/','홈')}${link(from,'/about/','강사 소개')}<div class="mobile-group"><strong>강의 안내</strong>${link(from,'/programs/','전체 강의')}${link(from,'/programs/business-ai/','소상공인 AI 마케팅')}${link(from,'/programs/senior-smartphone/','시니어 스마트폰')}${link(from,'/programs/organization/','기관 맞춤 출강')}</div><div class="mobile-group"><strong>교육 현장</strong>${link(from,'/field/','교육 현장 전체')}</div>${link(from,'/blog/','블로그')}${link(from,'/channels/','소식·채널')}${link(from,'/reviews/','후기·FAQ')}${link(from,'/contact/','강의 문의')}`;
  return `<header class="site-header"><div class="wrap header-inner"><a class="brand" href="${relative(from,'/')}" aria-label="오정숙 강사 홈"><img src="${asset(from,'logo.png')}" alt="" width="54" height="54"><span>오정숙 강사</span></a><nav class="main-nav" aria-label="주 메뉴">${nav}</nav>${link(from,'/contact/','강의 문의','button button-dark header-cta')}<button class="menu-button" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="mobile-nav"><span></span><span></span><span></span></button></div><nav id="mobile-nav" class="mobile-nav" aria-label="모바일 메뉴">${mobileNav}</nav></header>`;
}
function footer(from) {
  return `<footer class="site-footer"><div class="wrap footer-top"><div><a class="footer-brand" href="${relative(from,'/')}" aria-label="오정숙 강사 홈"><img src="${asset(from,'logo.png')}" alt="" width="48" height="48"><span>오정숙 강사</span></a><p>어렵던 디지털을 내 손으로 해내는 수업.</p></div><div class="footer-links"><div><strong>둘러보기</strong>${link(from,'/about/','강사 소개')}${link(from,'/programs/','강의 안내')}${link(from,'/field/','교육 현장')}${link(from,'/reviews/','수강 후기')}</div><div><strong>더 알아보기</strong>${link(from,'/blog/','블로그')}${link(from,'/channels/','소식·채널')}${link(from,'/faq/','자주 묻는 질문')}${link(from,'/contact/','강의 문의')}</div><div><strong>공식 채널</strong><a href="${social.blog}" target="_blank" rel="noopener noreferrer">네이버 블로그</a><a href="${social.instagram}" target="_blank" rel="noopener noreferrer">인스타그램</a><a href="${social.threads}" target="_blank" rel="noopener noreferrer">쓰레드</a></div></div></div><div class="wrap footer-bottom"><span>© 2026 똑디쌤 오정숙 강사</span><span>배우고, 직접 해보고, 혼자 다시 해보는 수업</span></div></footer>`;
}
function layout(from, body) {
  const title = titles[from];
  const safeTitle = escapeHtml(title);
  const safeDescription = escapeHtml(descriptions[from]);
  const ogImage = siteUrl ? `${siteUrl}/assets/og-image.png` : asset(from,'og-image.png');
  const canonical = siteUrl + from;
  const structuredData = pageJsonLd({ route: from, origin: siteUrl, title, description: descriptions[from], titles, blogPosts, blogSeries, social, faqs });
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#153d30"><meta name="description" content="${safeDescription}"><title>${safeTitle} | 똑디쌤 오정숙 강사</title><link rel="canonical" href="${canonical}"><link rel="icon" href="${asset(from,'favicon.ico')}" sizes="any"><link rel="icon" href="${asset(from,'favicon-48.png')}" type="image/png" sizes="48x48"><link rel="apple-touch-icon" href="${asset(from,'apple-touch-icon.png')}"><link rel="manifest" href="${asset(from,'site.webmanifest')}"><meta property="og:type" content="website"><meta property="og:title" content="${safeTitle} | 똑디쌤 오정숙 강사"><meta property="og:description" content="${safeDescription}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${ogImage}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="똑디쌤 오정숙 강사 로고와 실습형 디지털 교육 소개"><meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">${structuredData}</script><link rel="stylesheet" href="${asset(from,'site.css')}"><script src="${asset(from,'site.js')}" defer></script></head><body><a class="skip-link" href="#main">본문 바로가기</a>${header(from)}<main id="main">${body}</main>${footer(from)}</body></html>`;
}
function pageHero(kicker, title, detail, tone='') { return `<section class="page-hero ${tone}"><div class="wrap page-hero-inner">${eyebrow(kicker)}<h1>${title}</h1><p>${detail}</p></div></section>`; }
const home = from => layout(from, `
<section class="hero"><div class="wrap hero-grid"><div class="hero-copy">${eyebrow('LEARN IT. DO IT. KEEP IT.')}<h1>어렵던 디지털을<br><em>내 손으로</em><br>해내는 수업.</h1><p>가게 홍보 글 한 편, 스마트폰 기능 한 가지.<br>똑디쌤과 직접 해보고 수업이 끝난 뒤에도 혼자 써보세요.</p><div class="hero-actions">${link(from,'/programs/','나에게 맞는 강의 보기','button button-lime')}${link(from,'/contact/','기관 출강 문의','button button-outline')}</div><div class="hero-tags"><span>초보자 눈높이</span><span>본인 기기로 실습</span><span>한 회차 한 결과물</span></div></div><div class="hero-art"><div class="hero-blob"></div><div class="hero-rings"></div><img src="${asset(from,'profile.png')}" alt="똑디쌤 오정숙 강사" class="hero-person"><div class="hero-label"><span>AI · DIGITAL TUTOR</span><strong>오정숙 <small>똑디쌤</small></strong></div><div class="hero-note"><span>수업의 목표</span><strong>“내손으로 직접 해냈어요!”</strong></div></div></div></section>
<section class="audience section"><div class="wrap"><div class="section-heading-row">${sectionHead('FOR YOU','어떤 배움이 필요하세요?','지금 필요한 장면에서 시작하면 수업이 더 쉬워집니다.')}</div><div class="audience-grid"><a href="${relative(from,'/programs/business-ai/')}" class="audience-card"><span class="audience-symbol">가게</span><span class="audience-index">01</span><h3>홍보가 막막한<br>사장님</h3><p>내 가게를 알리는 글과 이미지를 직접 만들고 싶어요.</p><strong>소상공인 AI 마케팅</strong></a><a href="${relative(from,'/programs/senior-smartphone/')}" class="audience-card"><span class="audience-symbol">생활</span><span class="audience-index">02</span><h3>스마트폰이 낯선<br>어르신</h3><p>자주 쓰는 기능을 천천히 배우고 혼자 해보고 싶어요.</p><strong>시니어 스마트폰</strong></a><a href="${relative(from,'/programs/organization/')}" class="audience-card"><span class="audience-symbol">교육</span><span class="audience-index">03</span><h3>현장형 강사가 필요한<br>기관 담당자</h3><p>대상과 목적에 맞는 실습 중심 수업이 필요해요.</p><strong>기관 맞춤 출강</strong></a></div></div></section>
<section class="programs-section section"><div class="wrap">${sectionHead('THE PROGRAMS','배우는 사람에 맞춰<br>수업을 고릅니다','수업을 듣고 나서 내 손에 무엇이 남을지 먼저 생각합니다.')}<div class="program-grid">${programData.map(x=>programCard(from,x)).join('')}</div><div class="section-foot">${link(from,'/programs/','강의 전체 살펴보기','text-link')}</div></div></section>
<section class="method-section section"><div class="wrap method-grid"><div>${eyebrow('HOW WE LEARN')}<h2>설명은 짧게.<br>해보는 시간은<br><em>충분하게.</em></h2><p>한 번에 많은 기능을 외우는 대신, 오늘 할 한 가지를 끝까지 해봅니다. 질문은 반복해도 괜찮습니다.</p>${link(from,'/about/','똑디쌤의 수업 방식','button button-outline-dark')}</div><div class="method-steps"><div><span>하나</span><strong>오늘 할 일을 눈으로 봅니다.</strong></div><div><span>직접</span><strong>내 폰과 내 자료로 따라 합니다.</strong></div><div><span>다시</span><strong>결과물을 저장하고 혼자 해봅니다.</strong></div></div></div></section>
<section class="field-section section"><div class="wrap">${sectionHead('IN THE CLASSROOM','배움의 현장에는<br>각자의 속도가 있습니다','수업 주제에 따른 장면과 실습의 모습을 살펴보세요.')}<div class="field-grid">${fieldCard(from,'AI MARKETING','가게를 소개하는 문장 만들기','내 가게의 장점을 찾아 홍보 글로 다듬는 수업입니다.','class-digital-practice.jpg')}${fieldCard(from,'SMARTPHONE','내 폰으로 생활 기능 익히기','자주 쓰는 기능을 본인 스마트폰으로 반복합니다.','class-smartphone-room.jpg')}${fieldCard(from,'CUSTOM CLASS','대상에 맞춘 실습 수업','참여자의 수준과 목표에 맞춰 순서를 조정합니다.','class-computer-lab.jpg')}</div><div class="section-foot">${link(from,'/field/','교육 현장 더 보기','text-link')}</div></div></section>
<section class="testimonial-section section"><div class="wrap testimonial-grid"><div>${eyebrow('FROM LEARNERS')}<h2>“저도 할 수 있다는<br>자신감이 생겼어요.”</h2><p>수강생이 직접 남긴 이야기를 확인해보세요.</p>${link(from,'/reviews/','수강 후기 보기','text-link')}</div><blockquote>“처음엔 AI가 너무 어렵게 느껴졌는데 오정숙 선생님이 하나하나 알려주셔서 저도 할 수 있다는 자신감이 생겼어요!”<footer>김○○ · 생성형 AI 활용 교육 수강</footer></blockquote></div></section>
<section class="channel-preview section"><div class="wrap"><div class="section-heading-row">${sectionHead('STAY CONNECTED','수업 밖에서도<br>배움은 이어집니다','긴 이야기부터 짧은 팁까지, 편한 채널에서 만나보세요.')}${link(from,'/channels/','소식·채널 보기','text-link')}</div><div class="channel-grid"><a href="${relative(from,'/blog/')}" class="channel-tile"><span class="channel-icon blog">B</span><h3>똑디쌤 블로그</h3><p>세 시리즈의 첫 글부터 차례로</p><strong>블로그 보기</strong></a><a href="${social.instagram}" target="_blank" rel="noopener noreferrer" class="channel-tile"><span class="channel-icon instagram">◎</span><h3>인스타그램</h3><p>수업 현장과 이미지·영상 기록</p><strong>인스타그램 방문</strong></a><a href="${social.threads}" target="_blank" rel="noopener noreferrer" class="channel-tile"><span class="channel-icon threads">@</span><h3>쓰레드</h3><p>짧은 AI·디지털 팁과 생각</p><strong>쓰레드 방문</strong></a></div></div></section>
<section class="faq-preview section"><div class="wrap faq-preview-grid"><div>${eyebrow('GOOD TO KNOW')}<h2>처음이어도<br>괜찮을까요?</h2><p>수업 전에 궁금할 만한 내용을 먼저 정리했습니다.</p>${link(from,'/faq/','자주 묻는 질문','text-link')}</div><div class="faq-list"><details><summary>AI를 한 번도 사용해 본 적이 없어도 되나요?</summary><p>네. 참여자의 경험과 기기 환경을 확인하고 기본 화면부터 시작할 수 있습니다.</p></details><details><summary>스마트폰 기종이 달라도 참여할 수 있나요?</summary><p>가능합니다. 기종에 따라 화면이 다를 수 있어 수업 전에 기기 구성을 확인합니다.</p></details><details><summary>기관 출강은 어떻게 준비하나요?</summary><p>대상, 인원, 장소, 희망 일정과 원하는 결과물을 알려주시면 구성을 검토합니다.</p></details></div></div></section>
${cta(from)}`);

const about = from => layout(from, `${pageHero('ABOUT DDOKDI','기술을 배우는 순간이<br>자신감이 되는 수업.','똑디쌤 오정숙 강사는 일상과 일터에서 바로 써볼 수 있는 디지털·AI 교육을 전합니다.','hero-pale')}<section class="section"><div class="wrap about-grid"><div class="about-photo"><img src="${asset(from,'profile.png')}" alt="오정숙 강사"></div><div>${eyebrow('HELLO, I’M DDOKDI')}<h2>어렵던 첫걸음을<br>함께 시작합니다.</h2><p>소상공인에게는 내 가게를 알리는 방법을, 시니어에게는 내 스마트폰을 편하게 쓰는 방법을 알려드립니다. 수업에서는 설명을 줄이고 직접 눌러 보고 만들어 보는 시간을 늘립니다.</p><div class="quote-box">“오늘 한 가지를 내 것으로 만들고,<br>내일 혼자 다시 해볼 수 있도록.”</div>${link(from,'/programs/','강의 살펴보기','button button-dark')}</div></div></section><section class="section soft"><div class="wrap">${sectionHead('TEACHING PRINCIPLES','똑디쌤의 수업을 만드는 세 가지 기준')}<div class="three-grid"><div class="simple-card"><span>01</span><h3>배우는 사람부터</h3><p>나이와 직업보다 지금 필요한 일, 익숙한 기기와 속도를 먼저 살핍니다.</p></div><div class="simple-card"><span>02</span><h3>설명보다 실습</h3><p>직접 눌러 보고 문장을 써보고 결과물을 저장하며 익힙니다.</p></div><div class="simple-card"><span>03</span><h3>수업 후에도 혼자</h3><p>한 번의 수업이 끝나도 다시 따라 할 수 있는 순서를 남깁니다.</p></div></div></div></section>${cta(from)}`);

const programs = from => layout(from, `${pageHero('FIND YOUR CLASS','나에게 맞는 배움은<br>어디에서 시작할까요?','대상과 지금 하고 싶은 일을 골라 보세요. 각 강의는 실제 기기와 자료로 해보는 실습을 중심으로 구성합니다.')}<section class="section"><div class="wrap"><div class="program-grid">${programData.map(x=>programCard(from,x)).join('')}</div></div></section><section class="section soft"><div class="wrap">${sectionHead('HOW TO CHOOSE','이런 고민이라면 여기에서 시작하세요')}<div class="choice-list"><a href="${relative(from,'/programs/business-ai/')}"><span>“우리 가게 홍보 글을 어떻게 써야 할지 모르겠어요.”</span><strong>소상공인 AI 마케팅</strong></a><a href="${relative(from,'/programs/senior-smartphone/')}"><span>“스마트폰에서 자주 쓰는 기능도 매번 헷갈려요.”</span><strong>시니어 스마트폰</strong></a><a href="${relative(from,'/programs/organization/')}"><span>“우리 기관 참여자에게 꼭 맞는 교육이 필요해요.”</span><strong>기관 맞춤 출강</strong></a></div></div></section>${cta(from,'어떤 강의가 맞을지 고민되세요?','교육 대상과 목표를 알려주시면 함께 살펴보겠습니다.')}`);

function detail(from, cfg) {
  const scenes = {
    '/programs/business-ai/': ['class-digital-practice.jpg','노트북과 스마트폰으로 함께 실습하는 교실','AI·디지털 실습 장면'],
    '/programs/senior-smartphone/': ['class-smartphone-wide.jpg','참여자들이 스마트폰을 들고 실습하는 교실','스마트폰을 직접 눌러 보는 시간'],
    '/programs/organization/': ['class-computer-lab.jpg','컴퓨터 실습 교실에서 진행되는 강의','기관 교육의 실습 공간']
  };
  const [photo, alt, caption] = scenes[from];
  const scene = `<section class="scene-section"><div class="wrap"><figure class="scene-figure"><img src="${asset(from,photo)}" alt="${alt}" loading="lazy"><figcaption>${caption}</figcaption></figure></div></section>`;
  return layout(from, `${pageHero(cfg.kicker,cfg.title,cfg.intro,cfg.tone)}${scene}<section class="section"><div class="wrap detail-grid"><div>${eyebrow('THIS CLASS IS FOR')}<h2>${cfg.forTitle}</h2><p>${cfg.forText}</p><ul class="check-list">${cfg.forList.map(x=>`<li>${x}</li>`).join('')}</ul></div><div class="outcome-card"><span>수업이 끝날 때</span><strong>${cfg.result}</strong><p>${cfg.resultText}</p></div></div></section><section class="section soft"><div class="wrap">${sectionHead('CLASS FLOW','이렇게 한 단계씩 배웁니다',cfg.flowIntro)}<div class="four-grid">${cfg.steps.map((x,i)=>`<div class="simple-card"><span>${String(i+1).padStart(2,'0')}</span><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}</div></div></section><section class="section"><div class="wrap detail-grid"><div>${eyebrow('BEFORE CLASS')}<h2>함께 준비하면<br>좋은 것들</h2><p>${cfg.prep}</p></div><div class="related-card"><span>다음으로 살펴보세요</span><h3>${cfg.relatedTitle}</h3><p>${cfg.relatedText}</p>${link(from,cfg.relatedPath,'페이지 보기','text-link')}</div></div></section>${cta(from,`${cfg.short} 수업이 필요하신가요?`,'대상과 희망 일정, 원하는 결과물을 알려주세요.')}`);
}
const business = from => detail(from,{kicker:'FOR SMALL BUSINESS',title:'우리 가게를 알리는 말,<br>AI와 함께 직접 만듭니다.',intro:'홍보 글을 어떻게 시작할지 막막한 사장님을 위해 내 가게의 자료로 콘텐츠를 만드는 실습입니다.',tone:'hero-pale',forTitle:'홍보를 직접<br>시작하고 싶은 분',forText:'AI가 처음이어도 괜찮습니다. 내 가게의 말과 사진을 바탕으로 한 편을 완성하는 데 집중합니다.',forList:['가게 소개 문장을 정리하고 싶은 분','사진과 메모로 게시물을 만들고 싶은 분','다음 홍보 글도 혼자 써보고 싶은 분'],result:'게시할 수 있는<br>홍보 콘텐츠 한 편',resultText:'가게 소개 3줄부터 홍보 글 초안과 이미지 구성까지 연결합니다.',flowIntro:'실제 가게의 자료를 쓰는 순서입니다.',steps:[['가게의 말 찾기','고객이 궁금해할 장면과 장점을 적습니다.'],['AI에게 요청하기','대상과 목적을 넣어 글 초안을 만듭니다.'],['사진과 구성 고르기','실제 상품·공간이 잘 보이는 이미지를 고릅니다.'],['게시하고 반복하기','제목을 다듬고 다음에도 쓸 틀을 남깁니다.']],prep:'가게 소개 자료, 상품이나 매장 사진, 평소 사용하는 스마트폰을 준비해 주세요. 실제 회차와 시간은 요청 조건에 맞춰 정합니다.',relatedTitle:'비슷한 수업 장면 보기',relatedText:'소상공인 대상 실습이 어떤 모습인지 살펴보세요.',relatedPath:'/field/',short:'소상공인 AI 마케팅'});
const senior = from => detail(from,{kicker:'FOR SENIORS',title:'천천히 눌러 보고,<br>내일도 혼자 해봅니다.',intro:'내 스마트폰으로 가장 자주 쓰는 기능부터 한 가지씩 배우는 생활 밀착형 수업입니다.',tone:'hero-sky',forTitle:'스마트폰을<br>편하게 쓰고 싶은 분',forText:'기기마다 다른 화면을 함께 살피며 손이 따라갈 수 있는 속도로 진행합니다.',forList:['글자 크기와 화면을 보기 편하게 바꾸고 싶은 분','연락처·알람·일정 기능을 써보고 싶은 분','같은 질문을 반복하며 익히고 싶은 분'],result:'내 폰에서<br>혼자 다시 해보는 기능',resultText:'수업 시간에 직접 눌러 보고 일상에서 다시 써볼 순서를 익힙니다.',flowIntro:'한 회차에 생활 기능 하나를 깊게 연습합니다.',steps:[['화면 함께 보기','기종과 현재 화면을 먼저 확인합니다.'],['기능 찾아보기','버튼과 메뉴를 천천히 살펴봅니다.'],['내 손으로 실행','본인 휴대전화에서 직접 해봅니다.'],['다시 반복하기','처음부터 혼자 한 번 더 해봅니다.']],prep:'평소 사용하는 스마트폰과 충전기를 준비해 주세요. 기종과 운영체제 구성을 미리 알려주시면 수업을 준비하는 데 도움이 됩니다.',relatedTitle:'수업 방식 더 보기',relatedText:'똑디쌤이 어떤 속도로 실습을 이끄는지 확인해 보세요.',relatedPath:'/about/',short:'시니어 스마트폰'});
const organization = from => detail(from,{kicker:'FOR ORGANIZATIONS',title:'교육 대상에 맞춘<br>디지털·AI 수업.',intro:'기관의 목표와 참여자 수준에 맞춰 주제, 시간, 실습 결과물을 함께 설계합니다.',tone:'hero-peach',forTitle:'현장에 맞는<br>강의가 필요한 기관',forText:'같은 주제라도 참여자의 경험과 기기 환경에 따라 수업 순서를 조정합니다.',forList:['소상공인·시니어 대상 교육을 운영하는 기관','실습형 디지털·AI 특강이 필요한 곳','수업 후 결과물을 남기고 싶은 담당자'],result:'대상과 목표에 맞는<br>실습형 수업 구성',resultText:'교육 목적과 시간, 인원, 기기 환경을 확인해 제안합니다.',flowIntro:'문의부터 진행까지의 기본 흐름입니다.',steps:[['교육 목적 확인','대상·인원·희망 주제를 듣습니다.'],['수업 구성 협의','시간과 결과물에 맞춰 순서를 정합니다.'],['기기·장소 점검','현장 환경과 준비물을 확인합니다.'],['실습형 강의 진행','참여자가 직접 해보는 시간을 운영합니다.']],prep:'기관명, 담당자 연락 방법, 대상과 인원, 희망 일정·장소, 교육 목표를 알려주세요. 비용은 진행 조건을 확인한 뒤 협의합니다.',relatedTitle:'문의 전에 확인할 내용',relatedText:'출강 준비에 필요한 정보를 간단히 확인해 보세요.',relatedPath:'/faq/',short:'기관 맞춤 출강'});

const field = from => layout(from, `${pageHero('LEARNING IN ACTION','배우는 순간을<br>현장에 남깁니다.','실습을 중심으로 진행하는 똑디쌤의 수업 장면을 살펴보세요.','hero-pale')}<section class="section"><div class="wrap">${sectionHead('CLASSROOM SCENES','현장에서는 이렇게 배웁니다')}<div class="field-grid">${fieldCard(from,'소상공인 AI','가게 홍보 콘텐츠 실습','가게 자료를 바탕으로 소개 글과 이미지를 구성합니다.','class-digital-practice.jpg')}${fieldCard(from,'시니어 스마트폰','내 폰으로 생활 기능 연습','참여자 자신의 스마트폰에서 기능을 찾아 반복합니다.','class-smartphone-room.jpg')}${fieldCard(from,'기관 맞춤 출강','교육 목적에 맞춘 실습','참여자의 경험과 교육 목표에 따라 순서를 조정합니다.','class-computer-lab.jpg')}</div><figure class="field-feature"><img src="${asset(from,'class-smartphone-wide.jpg')}" alt="참여자들이 각자의 스마트폰을 들고 함께 실습하는 교실" loading="lazy"><figcaption>스마트폰 기능을 내 손으로 따라 해보는 시간</figcaption></figure></div></section>${cta(from)}`);
const reviewData = [
  ['처음엔 AI가 너무 어렵게 느껴졌는데 오정숙 선생님이 하나하나 알려주셔서 저도 할 수 있다는 자신감이 생겼어요! 지금은 매일 AI를 쓰고 있답니다','김○○ · 50대 주부','생성형 AI 활용 교육'],
  ['AI로 홍보 콘텐츠 만드는 법을 배우고 나서 인스타 반응이 완전히 달라졌어요. 혼자서도 콘텐츠를 뚝딱 만들 수 있게 됐습니다!','이○○ · 소상공인','소상공인 AI 마케팅 교육'],
  ['랜딩페이지를 직접 만들어서 제 강사 브랜드를 시작할 수 있었어요. URL이 생긴 순간 정말 뿌듯했습니다','박○○ · 예비강사','디지털 자립 & 브랜딩 교육'],
  ['제 업종에 맞춰서 해시태그 설정부터 피드 디자인, 릴스 기획까지 1:1 맞춤형으로 짚어주셔서 인스타를 통한 예약 문의와 방문이 정말 많이 늘었어요!','최○○ · 공방 운영','업종별 인스타 마케팅 실전 교육']
];
const reviews = from => layout(from, `${pageHero('STORIES FROM LEARNERS','해보니 달라진<br>배움의 이야기.','수강생이 남긴 후기를 통해 수업의 경험을 확인해 보세요.','hero-pale')}<section class="section"><div class="wrap"><div class="review-grid">${reviewData.map(([quote,name,course])=>`<blockquote class="review-card"><span class="review-mark">“</span><p>${quote}</p><footer><strong>${name}</strong><span>${course}</span></footer></blockquote>`).join('')}</div></div></section>${cta(from,'다음 이야기는 여러분의 차례입니다.','나에게 필요한 수업을 함께 찾아보세요.')}`);
const channels = from => layout(from, `${pageHero('BEYOND THE CLASSROOM','수업 밖에서도<br>함께 배우고 나눕니다.','자세한 글, 현장 이미지, 짧은 생각을 편한 채널에서 만나보세요.','hero-pale')}<section class="section"><div class="wrap"><div class="channel-feature blog-feature"><div><span class="channel-icon blog">B</span>${eyebrow('READ & LEARN')}<h2>네이버 블로그</h2><p>교육 이야기와 AI·스마트폰 실습 팁을 글로 차근차근 살펴보세요.</p><a href="${social.blog}" target="_blank" rel="noopener noreferrer" class="button button-dark">블로그 방문하기</a></div><div class="channel-illustration"><span>읽고</span><strong>한 번 더<br>해보기</strong></div></div><div class="channel-duo"><div class="channel-feature insta-feature"><span class="channel-icon instagram">◎</span>${eyebrow('SEE THE MOMENT')}<h2>인스타그램</h2><p>수업 현장과 짧은 영상, 다양한 교육 장면을 만날 수 있습니다.</p><a href="${social.instagram}" target="_blank" rel="noopener noreferrer" class="text-link">인스타그램 방문하기</a></div><div class="channel-feature threads-feature"><span class="channel-icon threads">@</span>${eyebrow('A QUICK IDEA')}<h2>쓰레드</h2><p>일상에서 바로 써볼 수 있는 짧은 AI·디지털 팁을 나눕니다.</p><a href="${social.threads}" target="_blank" rel="noopener noreferrer" class="text-link">쓰레드 방문하기</a></div></div></div></section>${cta(from)}`);
const faqs = [
  ['AI를 한 번도 사용해 본 적이 없어도 되나요?','네. 참여자의 경험과 기기 환경을 확인하고 기본 화면부터 시작할 수 있습니다.'],
  ['스마트폰 기종이 달라도 수업이 가능한가요?','가능합니다. 다만 화면과 메뉴 이름이 다를 수 있어 기종 구성을 미리 확인합니다.'],
  ['기관 출강은 어떻게 준비하나요?','교육 대상, 인원, 희망 날짜, 장소, 시간과 목표 결과물을 알려주세요. 그 내용을 바탕으로 강의 구성을 제안합니다.'],
  ['수업 시간과 비용은 어떻게 정하나요?','회차와 시간, 인원, 이동 거리, 교재와 준비 범위에 따라 협의합니다.'],
  ['수업 전에 무엇을 준비하면 되나요?','평소 사용하는 기기와 관련 자료를 준비해 주세요. 과정에 따라 필요한 준비물은 미리 안내합니다.']
];
const reviewsWithFaq = from => reviews(from).replace(
  '<section class="cta">',
  `<section class="section soft"><div class="wrap narrow">${sectionHead('FREQUENTLY ASKED','강의 전에 확인하세요','수강 후기와 함께 자주 묻는 질문도 살펴보세요.')}<div class="faq-list full">${faqs.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section><section class="cta">`
);
const faq = from => layout(from, `${pageHero('FREQUENTLY ASKED','수업 전에<br>궁금한 점을 모았습니다.','처음 참여하는 분과 기관 담당자가 자주 묻는 내용을 확인해 보세요.')}<section class="section"><div class="wrap narrow"><div class="faq-list full">${faqs.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>${cta(from,'더 궁금한 점이 있으신가요?','교육 상황을 알려주시면 확인해 답변드리겠습니다.')}`);
const contact = from => layout(from, `${pageHero('LET’S TALK','수업의 첫걸음,<br>필요한 이야기를 들려주세요.','기관 출강, 소상공인 교육, 시니어 스마트폰 수업을 문의해 주세요.','hero-pale')}
<section class="section"><div class="wrap contact-grid"><div>${eyebrow('BEFORE YOU INQUIRE')}<h2>이 네 가지를 알려주시면<br>수업을 구체화하기 쉬워집니다.</h2><div class="contact-steps"><div><span>01</span><strong>교육 대상</strong><p>누가 배우는지, 디지털 경험은 어떤지</p></div><div><span>02</span><strong>인원과 장소</strong><p>참여 인원과 교육 환경</p></div><div><span>03</span><strong>희망 일정</strong><p>가능한 날짜와 수업 시간</p></div><div><span>04</span><strong>원하는 결과</strong><p>수업 후 직접 해보고 싶은 일</p></div></div><p class="contact-email">이메일로 직접 문의: <a href="mailto:yamujinsuki0227@gmail.com">yamujinsuki0227@gmail.com</a></p></div>
<div class="contact-form-card"><span class="form-badge">강의 문의 접수</span><h2>수업 조건을 알려주세요.</h2><p>작성한 내용은 공식 이메일로 전달됩니다. <strong>문의하시는 분의 전화번호</strong>를 입력해 주세요.</p>
<form action="https://formsubmit.co/yamujinsuki0227@gmail.com" method="POST">
<input type="hidden" name="_subject" value="똑디쌤 홈페이지 강의 문의"><input type="hidden" name="_template" value="table"><input type="text" name="_honey" class="honeypot" tabindex="-1" autocomplete="off" aria-hidden="true">
<label for="inquiry-type">문의 유형 <span aria-hidden="true">*</span><select id="inquiry-type" name="문의 유형" required><option value="">선택해 주세요</option><option>기관 출강</option><option>소상공인 AI 마케팅</option><option>시니어 스마트폰</option><option>기타</option></select></label>
<label for="inquiry-name">이름 또는 기관명 <span aria-hidden="true">*</span><input id="inquiry-name" name="이름 또는 기관명" type="text" autocomplete="name" required></label>
<label for="inquiry-email">답변받을 이메일 <span aria-hidden="true">*</span><input id="inquiry-email" name="email" type="email" autocomplete="email" required></label>
<label for="inquiry-phone">문의자 전화번호 <span aria-hidden="true">*</span><input id="inquiry-phone" name="문의자 전화번호" type="tel" autocomplete="tel" inputmode="tel" required></label>
<label for="inquiry-audience">참여 대상·인원<input id="inquiry-audience" name="참여 대상과 인원" type="text" placeholder="예: 스마트폰 입문자 15명"></label>
<label for="inquiry-schedule">희망 날짜·장소<input id="inquiry-schedule" name="희망 날짜와 장소" type="text" placeholder="예: 12월 중, 서울"></label>
<label for="inquiry-message">문의 내용 <span aria-hidden="true">*</span><textarea id="inquiry-message" name="message" rows="6" minlength="10" placeholder="교육 목적과 원하는 결과물을 알려주세요." required></textarea></label>
<label class="contact-consent"><input type="checkbox" name="개인정보 전송 동의" value="동의" required><span>문의 답변을 위해 입력한 이메일·전화번호·문의 내용이 이메일 전송 서비스 FormSubmit을 거쳐 전달되는 데 동의합니다. <span aria-hidden="true">*</span></span></label>
<button class="button button-dark" type="submit">강의 문의 보내기</button><small>스팸 방지를 위해 제출 시 로봇 확인이 표시될 수 있습니다.</small>
</form></div></div></section>`);

const blogDate = post => `${Number(post.date.slice(0,4))}.${Number(post.date.slice(5,7))}.${Number(post.date.slice(8,10))}.`;
const blogCard = (from, post) => {
  const group = blogSeries.find(item => item.slug === post.seriesSlug);
  return `<article class="blog-post-card"><div class="blog-card-meta"><span>${escapeHtml(group.name)}</span><time datetime="${post.date}">${blogDate(post)}</time></div><h3>${link(from,post.path,escapeHtml(post.title))}</h3><p>${escapeHtml(post.excerpt)}</p><div class="blog-card-actions">${link(from,post.path,'글 살펴보기','text-link')}<a href="${post.sourceUrl}" target="_blank" rel="noopener noreferrer" class="text-link">원문 보기 ↗</a></div></article>`;
};
const blogTabs = (from, current = '') => `<nav class="blog-tabs" aria-label="블로그 시리즈"><a href="${relative(from,'/blog/')}"${!current ? ' aria-current="page"' : ''}>전체 글</a>${blogSeries.map(item => `<a href="${relative(from,`/blog/${item.slug}/`)}"${current === item.slug ? ' aria-current="page"' : ''}>${escapeHtml(item.name)}</a>`).join('')}</nav>`;
const blogHome = from => layout(from, `${pageHero('DDOKDI JOURNAL','블로그에서 이어지는 배움.','사장님 AI 실전, 수업 현장이야기, 시니어 스마트폰 활용의 첫 글부터 차례로 만나보세요.','hero-pale')}
<section class="section blog-section"><div class="wrap"><div class="section-heading-row">${sectionHead('THREE SERIES','관심 있는 이야기부터','각 시리즈에서 최초 발행일이 오래된 글 10개를 골랐습니다.')}<span class="blog-count">3개 시리즈 · 30개 글</span></div><div class="blog-series-grid">${blogSeries.map(item => `<a class="blog-series-card" href="${relative(from,`/blog/${item.slug}/`)}"><img src="${asset(from,item.image)}" alt="${item.slug === 'senior-smartphone' ? '스마트폰 실습 중인 교실' : '디지털 실습 수업이 진행되는 교실'}" loading="lazy"><div><span>${item.symbol} / SERIES</span><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.description)}</p><strong>시리즈 보기 →</strong></div></a>`).join('')}</div></div></section>
<section class="section soft blog-section"><div class="wrap">${sectionHead('FROM THE BEGINNING','오래된 글부터 읽어보세요','원문에서 확인한 글 소개를 싣고, 전체 내용은 네이버 블로그로 연결합니다.')}${blogTabs(from)}<div class="blog-post-grid">${blogPosts.map(post => blogCard(from,post)).join('')}</div></div></section>${cta(from)}`);
const blogSeriesPage = (from, group) => {
  const posts = blogPosts.filter(post => post.seriesSlug === group.slug);
  return layout(from, `${pageHero('DDOKDI JOURNAL',escapeHtml(group.name),escapeHtml(group.description),'hero-pale')}<section class="section blog-section"><div class="wrap">${blogTabs(from,group.slug)}<div class="blog-list-head"><div>${eyebrow('OLDEST FIRST')}<h2>첫 글부터 차례로</h2><p>원본 글의 최초 발행일을 기준으로 정렬했습니다.</p></div><strong>10개 글</strong></div><div class="blog-post-grid">${posts.map(post => blogCard(from,post)).join('')}</div></div></section>${cta(from)}`);
};
const blogArticle = (from, post) => {
  const group = blogSeries.find(item => item.slug === post.seriesSlug);
  const posts = blogPosts.filter(item => item.seriesSlug === post.seriesSlug);
  const index = posts.findIndex(item => item.id === post.id);
  const neighbors = `<nav class="blog-neighbors" aria-label="시리즈 앞뒤 글">${index > 0 ? link(from,posts[index-1].path,`← 이전 글: ${escapeHtml(posts[index-1].title)}`) : '<span></span>'}${index < posts.length-1 ? link(from,posts[index+1].path,`다음 글: ${escapeHtml(posts[index+1].title)} →`) : '<span></span>'}</nav>`;
  return layout(from, `<section class="page-hero hero-pale blog-article-hero"><div class="wrap page-hero-inner">${eyebrow(escapeHtml(group.name))}<h1>${escapeHtml(post.title)}</h1><p><time datetime="${post.date}T${post.time}:00+09:00">${blogDate(post)} ${post.time}</time> · 똑디쌤 오정숙</p></div></section><section class="section blog-article-section"><div class="wrap blog-article-wrap"><p class="blog-breadcrumb">${link(from,'/blog/','블로그')} <span aria-hidden="true">/</span> ${link(from,`/blog/${group.slug}/`,escapeHtml(group.name))}</p><div class="blog-excerpt"><span class="form-badge">원문에서 확인한 내용</span><p>${escapeHtml(post.excerpt)}</p></div><p class="blog-source-note">이 페이지는 원문 일부를 소개합니다. 전체 본문과 사진은 네이버 블로그 원문에서 읽을 수 있습니다.</p><a class="button button-dark" href="${post.sourceUrl}" target="_blank" rel="noopener noreferrer">네이버에서 전체 글 읽기 ↗</a>${neighbors}</div></section>`);
};

const pages = new Map([
  ['/',home],['/about/',about],['/programs/',programs],
  ['/programs/business-ai/',business],['/programs/senior-smartphone/',senior],
  ['/programs/organization/',organization],['/field/',field],
  ['/reviews/',reviewsWithFaq],['/channels/',channels],['/faq/',faq],['/contact/',contact]
]);
pages.set('/blog/', blogHome);
for (const group of blogSeries) pages.set(`/blog/${group.slug}/`, from => blogSeriesPage(from,group));
for (const post of blogPosts) pages.set(post.path, from => blogArticle(from,post));
for (const route of routes) {
  const path = join(dist, route.slice(1), 'index.html');
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, pages.get(route)(route), 'utf8');
}
await mkdir(join(dist, 'assets'), { recursive: true });
for (const file of ['profile.png','logo.png','class-smartphone-wide.jpg','class-digital-practice.jpg','class-computer-lab.jpg','class-smartphone-room.jpg','favicon.ico','favicon-48.png','apple-touch-icon.png','icon-192.png','icon-512.png','og-image.png','site.webmanifest','site.css','site.js']) {
  await copyFile(new URL(`./assets/${file}`, import.meta.url), join(dist, 'assets', file));
}
const xmlEscape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[char]));
// These pages received substantive navigation or content organization changes on this date.
// An absent lastmod is more accurate than inventing a modification date for other routes.
const knownLastmod = new Map([
  ['/', '2026-12-02'],
  ['/blog/', '2026-12-02'],
  ...blogSeries.map(item => [`/blog/${item.slug}/`, '2026-12-02'])
]);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(route => `  <url><loc>${xmlEscape(siteUrl + route)}</loc>${knownLastmod.has(route) ? `<lastmod>${knownLastmod.get(route)}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
await writeFile(join(dist, 'sitemap.xml'), sitemap, 'utf8');
await writeFile(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`, 'utf8');
await writeFile(join(dist, 'llms.txt'), `# 똑디쌤 오정숙 강사\n\n실습 중심의 디지털·AI 교육을 안내하는 공식 홈페이지입니다. 오정숙 강사(똑디쌤)는 참여자가 자신의 기기와 자료로 직접 해보고, 수업 뒤에도 혼자 다시 해보는 수업을 소개합니다.\n\n- 홈: ${siteUrl}/\n- 강사 소개와 수업 방식: ${siteUrl}/about/\n- 강의 안내: ${siteUrl}/programs/\n- 소상공인 AI 마케팅: ${siteUrl}/programs/business-ai/\n- 시니어 스마트폰: ${siteUrl}/programs/senior-smartphone/\n- 기관 맞춤 출강: ${siteUrl}/programs/organization/\n- 교육 현장: ${siteUrl}/field/\n- 블로그: ${siteUrl}/blog/\n- 사장님 AI 실전: ${siteUrl}/blog/business-ai/\n- 수업 현장이야기: ${siteUrl}/blog/class-stories/\n- 시니어 스마트폰 활용: ${siteUrl}/blog/senior-smartphone/\n- 소식·채널: ${siteUrl}/channels/\n- 후기·FAQ: ${siteUrl}/reviews/\n- 강의 문의: ${siteUrl}/contact/\n\n블로그 글 상세 페이지는 네이버 블로그 원문 일부를 소개하고 원문으로 연결합니다. 전체 글과 사진은 각 원문에서 확인하세요. 공식 네이버 블로그: ${social.blog}\n`, 'utf8');
console.log(`Built ${routes.length} pages in ${dist}`);
