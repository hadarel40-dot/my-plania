import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import FormErrorNotice from '@/components/FormErrorNotice';
import { getAttribution } from '@/lib/attribution';

const KINDS = [
  { id: 'next', label: 'אני רוצה להצטרף למחזור הבא' },
  { id: 'group', label: 'יש לנו קבוצה ורוצות להזמין אותך' },
];

const inputClass =
  'w-full bg-white/10 border border-white/25 rounded-md px-4 py-3 text-sm text-[#FAF6F1] placeholder:text-[#FAF6F1]/55 focus:outline-none focus:border-[#FAF6F1]';

export default function CInterestForm() {
  const [kind, setKind] = useState('next');
  const [form, setForm] = useState({ name: '', phone: '', email: '', group: '', note: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);
  const isGroup = kind === 'group';

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (sending) return;
    setFailed(false);
    setSending(true);
    const head = isGroup
      ? `[הזמנה לקבוצה${form.group.trim() ? `: ${form.group.trim()}` : ''}]`
      : '[מתעניינת למחזור הבא]';
    try {
      await base44.functions.invoke('submitCourseRegistration', {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        note: [head, form.note.trim()].filter(Boolean).join(' '),
        ...getAttribution(),
      });
      setSent(true);
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <p className="bg-[#FAF6F1]/10 border border-[#FAF6F1]/25 rounded-md px-5 py-6 text-center leading-relaxed">
        {isGroup
          ? 'תודה! קיבלתי את הפרטים ואחזור אלייך בקרוב כדי לתאם מועד שמתאים לכן.'
          : 'שמחתי! שמרתי לך מקום ברשימה. ברגע שייפתח מחזור חדש, את מהראשונות שיודעות.'}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 text-right">
      <div role="radiogroup" aria-label="סוג הפנייה" className="grid gap-2 sm:grid-cols-2 mb-2">
        {KINDS.map((k) => {
          const on = kind === k.id;
          return (
            <button
              key={k.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setKind(k.id)}
              className={`rounded-md px-4 py-3 text-[13px] leading-snug text-right transition-colors border ${
                on ? 'bg-[#FAF6F1] text-[#5E1D1D] border-[#FAF6F1] font-semibold' : 'border-white/30 text-[#FAF6F1]/85 hover:border-white/60'
              }`}
            >
              {k.label}
            </button>
          );
        })}
      </div>
      <input type="text" required value={form.name} onChange={update('name')} placeholder="שם מלא *" aria-label="שם מלא" className={inputClass} />
      <input type="tel" required value={form.phone} onChange={update('phone')} placeholder="טלפון *" aria-label="טלפון" dir="ltr" className={`${inputClass} text-left`} />
      <input type="email" required value={form.email} onChange={update('email')} placeholder="מייל *" aria-label="מייל" dir="ltr" className={`${inputClass} text-left`} />
      {isGroup && (
        <input
          type="text"
          value={form.group}
          onChange={update('group')}
          placeholder="מי הקבוצה, כמה משתתפות ואיפה"
          aria-label="פרטי הקבוצה"
          className={inputClass}
        />
      )}
      <textarea rows={2} value={form.note} onChange={update('note')} placeholder="משהו שכדאי שאדע? (לא חובה)" aria-label="הערה" className={inputClass} />
      <p className="text-xs text-[#FAF6F1]/70 leading-relaxed text-center">
        הפרטים ישמשו רק כדי לחזור אלייך בנוגע לקורס. בשליחה את מאשרת את{' '}
        <a href="/privacy" target="_blank" rel="noopener noreferrer" className="underline">מדיניות הפרטיות</a>.
      </p>
      {failed && <FormErrorNotice color="#FAF6F1" />}
      <button
        type="submit"
        disabled={sending}
        className="w-full py-3.5 rounded-md bg-[#FAF6F1] text-[#5E1D1D] font-bold text-sm transition hover:bg-white disabled:opacity-60"
      >
        {sending ? 'שולחת...' : isGroup ? 'שליחת פרטים' : 'שמרי לי מקום ברשימה'}
      </button>
    </form>
  );
}
