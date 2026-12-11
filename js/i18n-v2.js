/* Direction v2: only the strings the new sections add.
   Everything else stays in js/i18n.js so both files read from one place. */
(function () {
  var AR = window.SHADOWS_AR = window.SHADOWS_AR || {};
  var EN = window.SHADOWS_EN = window.SHADOWS_EN || {};

  var ar = {
    'v2.c1.client': 'اسم العميل', 'v2.c1.svc': 'الخدمة', 'v2.c1.line': 'سطر واحد عن الشغل اللي عملناه وليه نجح.', 'v2.c1.m': '—', 'v2.c1.ml': 'النتيجة',
    'v2.c2.client': 'اسم العميل', 'v2.c2.svc': 'الخدمة', 'v2.c2.line': 'سطر واحد عن الشغل اللي عملناه وليه نجح.', 'v2.c2.m': '—', 'v2.c2.ml': 'النتيجة',
    'v2.c3.client': 'اسم العميل', 'v2.c3.svc': 'الخدمة', 'v2.c3.line': 'سطر واحد عن الشغل اللي عملناه وليه نجح.', 'v2.c3.m': '—', 'v2.c3.ml': 'النتيجة',
    'v2.work.note': 'كل حالة: اسم العميل، الخدمة، ورقم حقيقي واحد. مفيش أرقام متألّفة هنا.',
    'hero.eyebrow': 'استوديو تسويق رقمي وإبداع',
    'hero.sub': 'تصوير وفيديو وحملات تخلّي براندك مستحيل يتنسي.',
    'studio.eyebrow': 'الاستوديو',
    'contact.eyebrow': 'تواصل'
  };
  var en = {
    'v2.c1.client': 'Client name', 'v2.c1.svc': 'Service delivered', 'v2.c1.line': 'One line on what we made and why it worked.', 'v2.c1.m': '—', 'v2.c1.ml': 'result',
    'v2.c2.client': 'Client name', 'v2.c2.svc': 'Service delivered', 'v2.c2.line': 'One line on what we made and why it worked.', 'v2.c2.m': '—', 'v2.c2.ml': 'result',
    'v2.c3.client': 'Client name', 'v2.c3.svc': 'Service delivered', 'v2.c3.line': 'One line on what we made and why it worked.', 'v2.c3.m': '—', 'v2.c3.ml': 'result',
    'v2.work.note': 'Each case carries a client name, the service and one real number. Nothing here is invented.',
    'mf.1': 'The world is full of noise.', 'mf.2': 'We chose silence.', 'mf.3': 'Our work speaks for us.'
  };
  for (var k in ar) if (!(k in AR) || /^v2\./.test(k)) AR[k] = ar[k];
  for (var j in en) if (!(j in EN)) EN[j] = en[j];
})();
