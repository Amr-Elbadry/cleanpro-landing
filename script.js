/* ============================================================
   1) قائمة الموبايل: نفتح ونقفل القائمة بزرار البرجر
   ============================================================ */
const burger = document.getElementById('burger');
const menu = document.getElementById('menu');

burger.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  burger.classList.toggle('active', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
});

// نقفل القائمة لما المستخدم يدوس على أي لينك جواها
menu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    menu.classList.remove('open');
    burger.classList.remove('active');
    burger.setAttribute('aria-expanded', 'false');
  });
});

/* ============================================================
   2) ظل للهيدر لما ننزل بالصفحة
   ============================================================ */
const header = document.getElementById('header');

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 10);
}, { passive: true });

/* ============================================================
   3) حركة ظهور الكروت لما نوصلها بالتمرير
   ============================================================ */
const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // مش محتاجين نراقبه تاني
      }
    });
  }, { threshold: 0.15 });

  revealItems.forEach(item => observer.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('visible'));
}

/* ============================================================
   4) التحقق من نموذج الحجز قبل الإرسال
   ============================================================ */
const form = document.getElementById('bookingForm');
const successMsg = document.getElementById('successMsg');

// دالة صغيرة بتطلع رسالة الخطأ تحت الحقل
function setError(input, message) {
  const field = input.closest('.field');
  const errorBox = field.querySelector('.error');
  field.classList.toggle('invalid', Boolean(message));
  errorBox.textContent = message || '';
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
}

// قواعد التحقق: كل حقل وشرطه ورسالته
const rules = {
  name(value) {
    if (!value) return 'اكتب اسمك.';
    if (value.length < 3) return 'اكتب اسمك كامل (3 حروف على الأقل)';
    return '';
  },
  phone(value) {
    if (!value) return 'اكتب رقم الموبايل.';
    const digits = value.replace(/[\s\-()]/g, '');
    if (!/^01[0-9]{9}$/.test(digits)) return 'اكتب رقم مصري صحيح من 11 رقم يبدأ بـ 01';
    return '';
  },
  address(value) {
    if (!value) return 'اكتب العنوان عشان نعرف نوصلك.';
    if (value.length < 8) return 'العنوان قصير — اكتب المنطقة والشارع ورقم العمارة';
    return '';
  },
  service(value) {
    return value ? '' : 'اختار الخدمة المطلوبة';
  }
};

// نربط كل حقل بقاعدته: تحقق عند الخروج من الحقل وعند التصحيح
Object.keys(rules).forEach(id => {
  const input = document.getElementById(id);
  if (!input) return;
  input.addEventListener('blur', () => setError(input, rules[id](input.value.trim())));
  input.addEventListener('input', () => {
    if (input.getAttribute('aria-invalid') === 'true') {
      setError(input, rules[id](input.value.trim()));
    }
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault(); // نمنع الصفحة إنها تعمل refresh

  let valid = true;
  let firstBad = null;

  Object.keys(rules).forEach(id => {
    const input = document.getElementById(id);
    if (!input) return;
    const message = rules[id](input.value.trim());
    setError(input, message);
    if (message) {
      valid = false;
      if (!firstBad) firstBad = input;
    }
  });

  // لو فيه خطأ نروح لأول حقل محتاج تصحيح
  if (!valid) {
    if (firstBad) {
      firstBad.focus({ preventScroll: true });
      firstBad.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return;
  }

  // لو كله تمام نعرض رسالة النجاح ونفضّي الفورم
  const name = document.getElementById('name').value.trim();
  successMsg.textContent = `شكرًا يا ${name.split(' ')[0]} — ده نموذج تجريبي: الطلب اتعرض على الشاشة بس، ومفيش بيانات اتبعتت ولا اتحفظت.`;
  successMsg.hidden = false;
  form.reset();
  Object.keys(rules).forEach(id => {
    const input = document.getElementById(id);
    if (input) setError(input, '');
  });
  successMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });

  setTimeout(() => { successMsg.hidden = true; }, 8000);
});

/* ============================================================
   5) سنة الفوتر
   ============================================================ */
const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());
