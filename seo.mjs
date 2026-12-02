const parentPaths = {
  '/about/': ['/'],
  '/programs/': ['/'],
  '/programs/business-ai/': ['/', '/programs/'],
  '/programs/senior-smartphone/': ['/', '/programs/'],
  '/programs/organization/': ['/', '/programs/'],
  '/field/': ['/'],
  '/reviews/': ['/'],
  '/channels/': ['/'],
  '/faq/': ['/'],
  '/contact/': ['/'],
  '/blog/': ['/']
};

export function pageJsonLd({ route, origin, title, description, titles, blogPosts, blogSeries, social, faqs }) {
  const url = origin + route;
  const personId = origin + '/#person';
  const websiteId = origin + '/#website';
  const post = blogPosts.find(item => item.path === route);
  const group = blogSeries.find(item => route === `/blog/${item.slug}/` || item.slug === post?.seriesSlug);
  const parents = post ? ['/', '/blog/', `/blog/${group.slug}/`] : group ? ['/', '/blog/'] : parentPaths[route];
  if (!parents && route !== '/') throw Error(`Missing breadcrumb path: ${route}`);

  const graph = [
    {
      '@type': 'Person',
      '@id': personId,
      name: '오정숙',
      alternateName: '똑디쌤',
      url: origin + '/about/',
      image: origin + '/assets/profile.png',
      sameAs: [social.blog, social.instagram, social.threads]
    },
    {
      '@type': 'WebSite',
      '@id': websiteId,
      url: origin + '/',
      name: '똑디쌤 오정숙 강사',
      inLanguage: 'ko-KR',
      creator: { '@id': personId }
    },
    {
      '@type': 'WebPage',
      '@id': url + '#webpage',
      url,
      name: title + ' | 똑디쌤 오정숙 강사',
      description,
      inLanguage: 'ko-KR',
      isPartOf: { '@id': websiteId },
      about: { '@id': personId },
      ...(post ? { isBasedOn: post.sourceUrl, citation: post.sourceUrl } : {})
    }
  ];
  if (route !== '/') {
    const path = [...parents, route];
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': url + '#breadcrumb',
      itemListElement: path.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item === '/' ? '홈' : titles[item],
        item: origin + item
      }))
    });
  }
  if (route.startsWith('/programs/') && route !== '/programs/') {
    graph.push({
      '@type': 'Service',
      '@id': url + '#service',
      name: title,
      description,
      serviceType: '디지털·AI 실습 교육',
      provider: { '@id': personId },
      url
    });
  }
  if (route === '/faq/') {
    graph.push({
      '@type': 'FAQPage',
      '@id': url + '#faq',
      mainEntity: faqs.map(([question, answer]) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer }
      }))
    });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}
