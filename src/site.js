const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#site-navigation');
const submenuGroups = [...document.querySelectorAll('[data-submenu]')];
const submenuToggles = [...document.querySelectorAll('.submenu-toggle')];

const setSubmenu = (group, open, returnFocus = false) => {
  if (!group) return;
  group.classList.toggle('is-open', open);
  const toggle = group.querySelector('.submenu-toggle');
  toggle?.setAttribute('aria-expanded', String(open));
  if (!open && returnFocus) toggle?.focus();
};

const closeSubmenus = except => {
  submenuGroups.forEach(group => {
    if (group !== except) setSubmenu(group, false);
  });
};

submenuToggles.forEach(toggle => {
  toggle.addEventListener('click', event => {
    event.stopPropagation();
    const group = toggle.closest('[data-submenu]');
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    closeSubmenus(group);
    setSubmenu(group, open);
  });
});

document.addEventListener('pointerdown', event => {
  if (!event.target.closest('[data-submenu]')) closeSubmenus();
});

if (menuButton && navigation) {
  const links = [...navigation.querySelectorAll('a')];
  const setMenu = (open, returnFocus = false) => {
    document.body.classList.toggle('menu-open', open);
    navigation.classList.toggle('is-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.querySelector('.menu-label').textContent = open ? '닫기' : '메뉴';
    if (open) links[0]?.focus();
    if (!open) closeSubmenus();
    if (!open && returnFocus) menuButton.focus();
  };

  menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  links.forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      const openSubmenu = submenuGroups.find(group => group.classList.contains('is-open'));
      if (openSubmenu) {
        setSubmenu(openSubmenu, false, true);
        return;
      }
      if (menuButton.getAttribute('aria-expanded') === 'true') setMenu(false, true);
    }
    if (event.key === 'Tab' && menuButton.getAttribute('aria-expanded') === 'true') {
      const focusable = [menuButton, ...navigation.querySelectorAll('a, button:not([disabled])')];
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  window.matchMedia('(min-width: 901px)').addEventListener('change', event => {
    if (event.matches) setMenu(false);
  });
}

const form = document.querySelector('#contact-form');
if (form) {
  const status = document.querySelector('#form-status');
  const submitButton = form.querySelector('button[type="submit"]');
  const messages = {
    'inquiry-type': '문의 유형을 선택해 주세요.',
    name: '이름 또는 기관명을 입력해 주세요.',
    'contact-method': '회신 가능한 연락 방법을 입력해 주세요.',
    audience: '참여 대상과 인원을 입력해 주세요.',
    schedule: '희망 날짜와 장소를 입력해 주세요.',
    message: '문의 내용을 10자 이상 입력해 주세요.',
    privacy: '개인정보 수집 동의가 필요합니다.',
  };

  const requestedType = new URLSearchParams(window.location.search).get('type');
  if (['organization', 'business', 'senior', 'other'].includes(requestedType)) {
    form.elements.inquiryType.value = requestedType;
  }

  const validate = field => {
    const error = document.querySelector(`#${field.id}-error`);
    let valid = field.checkValidity();
    if (field.id === 'message' && field.value.trim().length < 10) valid = false;
    field.setAttribute('aria-invalid', String(!valid));
    if (error) error.textContent = valid ? '' : messages[field.id];
    return valid;
  };

  [...form.elements].filter(field => field.id && messages[field.id]).forEach(field => {
    field.addEventListener('blur', () => validate(field));
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') validate(field);
    });
    field.addEventListener('change', () => validate(field));
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const fields = [...form.elements].filter(field => field.id && messages[field.id]);
    const valid = fields.map(validate).every(Boolean);
    if (!valid) {
      status.className = 'form-status error';
      status.textContent = '입력하지 않은 필수 항목을 확인해 주세요.';
      fields.find(field => field.getAttribute('aria-invalid') === 'true')?.focus();
      return;
    }

    if (!form.dataset.endpoint) {
      status.className = 'form-status notice-status';
      status.textContent = '문의 채널 준비 중입니다. 입력한 내용은 전송되거나 저장되지 않았습니다.';
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = '전송 중…';
    status.className = 'form-status';
    status.textContent = '문의 내용을 안전하게 전송하고 있습니다.';
    try {
      const response = await fetch(form.dataset.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!response.ok) throw new Error('request failed');
      form.reset();
      status.className = 'form-status success';
      status.textContent = '문의가 전송되었습니다. 확인 후 안내드리겠습니다.';
    } catch {
      status.className = 'form-status error';
      status.textContent = '문의 전송에 실패했습니다. 잠시 후 다시 시도해 주세요.';
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = '문의 내용 확인하기';
    }
  });
}
