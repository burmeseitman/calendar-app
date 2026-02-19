import React, { useEffect, useMemo, useState } from 'react';
import {
  addDays,
  addMonths,
  endOfMonth,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import {
  HiOutlineBolt,
  HiOutlineCalendarDays,
  HiOutlineFlag,
  HiOutlineGlobeAsiaAustralia,
  HiOutlineLink,
  HiOutlineMoon,
  HiOutlineSparkles,
  HiOutlineStar,
  HiOutlineSun,
} from 'react-icons/hi2';
import mcal from 'myanmar-calendar';
import {
  GAZETTED_HOLIDAY_SOURCES,
  GAZETTED_HOLIDAYS_BY_YEAR,
} from './data/myanmarGazettedHolidays';
import './App.css';

const EN_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MM_WEEKDAYS = ['တနင်္ဂနွေ', 'တနင်္လာ', 'အင်္ဂါ', 'ဗုဒ္ဓဟူး', 'ကြာသပတေး', 'သောကြာ', 'စနေ'];

// Historical 12-year Burmese Jovian cycle names (not the Indian 60-year cycle).
const JOVIAN_CYCLE = [
  'Hpusha',
  'Magha',
  'Phalguni',
  'Citra',
  'Visakha',
  'Jyeshtha',
  'Ashadha',
  'Sravana',
  'Bhadrapaha',
  'Asvini',
  'Krittika',
  'Mrigasiras',
];

const FALLBACK_FIXED_HOLIDAYS = [
  { month: 0, day: 1, en: "New Year's Day", my: 'နှစ်သစ်ကူးနေ့' },
  { month: 0, day: 4, en: 'Independence Day', my: 'လွတ်လပ်ရေးနေ့' },
  { month: 1, day: 12, en: 'Union Day', my: 'ပြည်ထောင်စုနေ့' },
  { month: 2, day: 2, en: "Peasants' Day", my: 'တောင်သူလယ်သမားနေ့' },
  { month: 2, day: 27, en: 'Armed Forces Day', my: 'တပ်မတော်နေ့' },
  { month: 4, day: 1, en: 'Labour Day', my: 'အလုပ်သမားနေ့' },
  { month: 6, day: 19, en: "Martyrs' Day", my: 'အာဇာနည်နေ့' },
  { month: 11, day: 25, en: 'Christmas Day', my: 'ခရစ္စမတ်နေ့' },
];

const LUNAR_HOLIDAY_BY_MONTH = {
  Kason: { en: 'Full Moon Day of Kason', my: 'ကဆုန်လပြည့်နေ့' },
  Waso: { en: 'Full Moon Day of Waso', my: 'ဝါဆိုလပြည့်နေ့' },
  Thadingyut: { en: 'Full Moon Day of Thadingyut', my: 'သီတင်းကျွတ်လပြည့်နေ့' },
  Tazaungmon: { en: 'Full Moon Day of Tazaungmon', my: 'တန်ဆောင်မုန်းလပြည့်နေ့' },
  Tabaung: { en: 'Full Moon Day of Tabaung', my: 'တပေါင်းလပြည့်နေ့' },
};

const TEXT = {
  en: {
    title: 'English + Burmese Calendar',
    subtitle: 'Burmese dates are shown with a lunisolar conversion (Tagu, Kason, etc.).',
    today: 'Today',
    prev: 'Previous month',
    next: 'Next month',
    selectedDate: 'Selected Date',
    gregorian: 'Gregorian',
    burmeseLunarEn: 'Myanmar lunisolar (EN)',
    burmeseLunarMm: 'Myanmar lunisolar (MM)',
    burmeseYear: 'Myanmar Year (ME)',
    jovian: 'Jovian Cycle (12-year, historical)',
    cycleRemainder: 'Cycle remainder',
    holidays: 'Myanmar Holidays This Month',
    holidaysEmpty: 'No listed Myanmar holidays in this Gregorian month.',
    holidaysFallback: 'Using fallback holiday rules because no gazetted dataset is available for this year.',
    holidayGazetted: 'Gazetted',
    holidayEstimated: 'Estimated',
    holidayDerived: 'Derived',
    holidaySource: 'Holiday data source',
    moreHolidays: 'more holidays',
    source: 'Reference: Burmese calendar (Wikipedia)',
    light: 'Light',
    dark: 'Dark',
  },
  my: {
    title: 'အင်္ဂလိပ် + မြန်မာ ပြက္ခဒိန်',
    subtitle: 'မြန်မာရက်စွဲကို လကွတ်-နေကွတ် ပြက္ခဒိန်စနစ်နဲ့ ပြောင်းလဲပြထားပါတယ်။',
    today: 'ယနေ့',
    prev: 'ယခင်လ',
    next: 'နောက်လ',
    selectedDate: 'ရွေးချယ်ထားသော ရက်စွဲ',
    gregorian: 'ဂရီဂိုရီယန်',
    burmeseLunarEn: 'မြန်မာ လကွတ်-နေကွတ် (EN)',
    burmeseLunarMm: 'မြန်မာ လကွတ်-နေကွတ် (MM)',
    burmeseYear: 'မြန်မာနှစ် (ME)',
    jovian: 'ဂြိုဟ်ပတ် ၁၂ နှစ်စက်ဝိုင်း (သမိုင်းဝင်)',
    cycleRemainder: 'နှစ်စားကြွင်း',
    holidays: 'ဤလအတွင်း မြန်မာ အားလပ်ရက်များ',
    holidaysEmpty: 'ဤဂရီဂိုရီယန်လအတွင်း စာရင်းဝင်အားလပ်ရက် မရှိပါ။',
    holidaysFallback: 'ဤနှစ်အတွက် gazetted အားလပ်ရက်ဒေတာ မရှိသေးသဖြင့် fallback စည်းမျဉ်းဖြင့်ပြထားပါသည်။',
    holidayGazetted: 'တရားဝင်',
    holidayEstimated: 'ခန့်မှန်းဒေတာ',
    holidayDerived: 'ခန့်မှန်း',
    holidaySource: 'အားလပ်ရက် ဒေတာရင်းမြစ်',
    moreHolidays: 'အားလပ်ရက်များ ထပ်မံ',
    source: 'ရည်ညွှန်းချက်: Burmese calendar (Wikipedia)',
    light: 'အလင်း',
    dark: 'အမှောင်',
  },
};

function toIsoDate(date) {
  return format(date, 'yyyy-MM-dd');
}

function fromIsoDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function parseMyanmarEnglish(text) {
  const match = text.match(/^(\d+)\s+([^,]+),\s*(\d+)$/);
  if (!match) {
    return { day: null, month: '', year: null };
  }

  return {
    day: Number(match[1]),
    month: match[2],
    year: Number(match[3]),
  };
}

function parseMyanmarBurmese(text) {
  const parts = text.trim().split(/\s+/);
  return {
    day: parts[0] || '',
    month: parts[1] || '',
    year: parts[2] || '',
  };
}

function getMyanmarDetails(date) {
  const enText = mcal.toMyanmar(date, 'en');
  const mmText = mcal.toMyanmar(date, 'mm');

  const en = parseMyanmarEnglish(enText);
  const mm = parseMyanmarBurmese(mmText);

  const yearRemainder = en.year === null ? null : ((en.year % 12) + 12) % 12;
  const jovianYear = yearRemainder === null ? '' : JOVIAN_CYCLE[yearRemainder];

  return {
    enText,
    mmText,
    dayInMyanmarMonth: en.day,
    myanmarMonthEn: en.month,
    enDayMonth: en.day === null ? enText.replace(',', '') : `${en.day} ${en.month}`,
    mmDayMonth: `${mm.day} ${mm.month}`.trim(),
    enMonthYear: en.year === null ? enText : `${en.month} ${en.year} ME`,
    mmMonthYear: `${mm.month} ${mm.year}`.trim(),
    myanmarYear: en.year,
    yearRemainder,
    jovianYear,
  };
}

function expandGazettedEntries(year) {
  const entries = GAZETTED_HOLIDAYS_BY_YEAR[year] || [];
  const expanded = [];

  entries.forEach((entry) => {
    const start = fromIsoDate(entry.start);
    const end = fromIsoDate(entry.end || entry.start);

    for (let date = start; date <= end; date = addDays(date, 1)) {
      expanded.push({
        id: `${toIsoDate(date)}-${entry.id}`,
        date: new Date(date),
        type: entry.type || 'gazetted',
        sourceId: entry.sourceId,
        nameEn: entry.nameEn,
        nameMy: entry.nameMy,
      });
    }
  });

  return expanded;
}

function buildFallbackMonthHolidays(currentMonth) {
  const holidays = [];
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);

  for (let date = monthStart; date <= monthEnd; date = addDays(date, 1)) {
    const detail = getMyanmarDetails(date);

    const fixed = FALLBACK_FIXED_HOLIDAYS.find(
      (holiday) => holiday.month === date.getMonth() && holiday.day === date.getDate()
    );

    if (fixed) {
      holidays.push({
        id: `${toIsoDate(date)}-fixed-${fixed.en}`,
        date: new Date(date),
        type: 'derived',
        sourceId: 'fallback-rules',
        nameEn: fixed.en,
        nameMy: fixed.my,
      });
    }

    if (detail.dayInMyanmarMonth === 15 && LUNAR_HOLIDAY_BY_MONTH[detail.myanmarMonthEn]) {
      const lunar = LUNAR_HOLIDAY_BY_MONTH[detail.myanmarMonthEn];
      holidays.push({
        id: `${toIsoDate(date)}-lunar-${detail.myanmarMonthEn}`,
        date: new Date(date),
        type: 'derived',
        sourceId: 'fallback-rules',
        nameEn: lunar.en,
        nameMy: lunar.my,
      });
    }
  }

  return holidays;
}

function App() {
  const [currentMonth, setCurrentMonth] = useState(() => startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [theme, setTheme] = useState(() => localStorage.getItem('calendar-theme') || 'light');
  const [language, setLanguage] = useState(() => localStorage.getItem('calendar-language') || 'en');

  const t = TEXT[language];

  const formatEnMonth = useMemo(
    () => new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }),
    []
  );
  const formatEnFull = useMemo(
    () => new Intl.DateTimeFormat('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
    []
  );

  useEffect(() => {
    localStorage.setItem('calendar-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('calendar-language', language);
  }, [language]);

  const calendarRows = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 0 });

    const rows = [];
    let day = startDate;

    for (let week = 0; week < 6; week += 1) {
      const weekDays = [];
      for (let i = 0; i < 7; i += 1) {
        weekDays.push(day);
        day = addDays(day, 1);
      }

      rows.push(weekDays);
    }

    return rows;
  }, [currentMonth]);

  const selectedMyanmar = useMemo(() => getMyanmarDetails(selectedDate), [selectedDate]);

  const monthMyanmarRange = useMemo(() => {
    const startDetail = getMyanmarDetails(startOfMonth(currentMonth));
    const endDetail = getMyanmarDetails(endOfMonth(currentMonth));

    if (language === 'my') {
      if (startDetail.mmMonthYear === endDetail.mmMonthYear) {
        return startDetail.mmMonthYear;
      }
      return `${startDetail.mmMonthYear} - ${endDetail.mmMonthYear}`;
    }

    if (startDetail.enMonthYear === endDetail.enMonthYear) {
      return startDetail.enMonthYear;
    }
    return `${startDetail.enMonthYear} - ${endDetail.enMonthYear}`;
  }, [currentMonth, language]);

  const hasYearDataset = useMemo(() => {
    const year = currentMonth.getFullYear();
    return Boolean(GAZETTED_HOLIDAYS_BY_YEAR[year]);
  }, [currentMonth]);

  const monthHolidays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);

    const holidayPool = hasYearDataset
      ? expandGazettedEntries(year)
      : buildFallbackMonthHolidays(currentMonth);

    return holidayPool
      .filter((holiday) => holiday.date >= monthStart && holiday.date <= monthEnd)
      .sort((a, b) => a.date - b.date)
      .map((holiday) => {
        const detail = getMyanmarDetails(holiday.date);

        return {
          ...holiday,
          isoDate: toIsoDate(holiday.date),
          enDate: format(holiday.date, 'MMM d'),
          mmDate: detail.mmDayMonth,
        };
      });
  }, [currentMonth, hasYearDataset]);

  const holidaysByDate = useMemo(() => {
    const grouped = {};

    monthHolidays.forEach((holiday) => {
      const key = holiday.isoDate;
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(holiday);
    });

    return grouped;
  }, [monthHolidays]);

  const visibleMonthHolidays = monthHolidays.slice(0, 2);
  const hiddenHolidayCount = Math.max(0, monthHolidays.length - visibleMonthHolidays.length);

  const usedSources = useMemo(() => {
    if (!hasYearDataset) {
      return [];
    }

    const sourceIds = new Set(monthHolidays.map((holiday) => holiday.sourceId));
    return GAZETTED_HOLIDAY_SOURCES.filter((source) => sourceIds.has(source.id));
  }, [hasYearDataset, monthHolidays]);

  return (
    <div className={`app-shell theme-${theme}`}>
      <main className="calendar-page">
        <section className="hero-card">
          <div>
            <h1 className="title-with-icon">
              <HiOutlineCalendarDays aria-hidden="true" />
              {t.title}
            </h1>
            <p>{t.subtitle}</p>
          </div>

          <div className="toolbar">
            <div className="chip-group" role="group" aria-label="Language">
              <button
                type="button"
                className={language === 'en' ? 'chip active' : 'chip'}
                onClick={() => setLanguage('en')}
              >
                <span className="flag-badge flag-gb" aria-hidden="true">
                  GB
                </span>
                English
              </button>
              <button
                type="button"
                className={language === 'my' ? 'chip active' : 'chip'}
                onClick={() => setLanguage('my')}
              >
                <span className="flag-badge flag-mm" aria-hidden="true">
                  MM
                </span>
                မြန်မာ
              </button>
            </div>

            <button
              type="button"
              className="theme-toggle"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            >
              {theme === 'light' ? <HiOutlineMoon aria-hidden="true" /> : <HiOutlineSun aria-hidden="true" />}
              {theme === 'light' ? t.dark : t.light}
            </button>
          </div>
        </section>

        <section className="calendar-layout">
          <section className="calendar-card">
            <header className="calendar-head">
              <button
                type="button"
                className="icon-btn"
                onClick={() => setCurrentMonth((d) => subMonths(d, 1))}
                aria-label={t.prev}
              >
                &#8249;
              </button>

              <div className="month-title">
                <h2>{formatEnMonth.format(currentMonth)}</h2>
                <p>{monthMyanmarRange}</p>
              </div>

              <button
                type="button"
                className="icon-btn"
                onClick={() => setCurrentMonth((d) => addMonths(d, 1))}
                aria-label={t.next}
              >
                &#8250;
              </button>
            </header>

            <button type="button" className="today-btn" onClick={() => setCurrentMonth(startOfMonth(new Date()))}>
              {t.today}
            </button>

            <div className="weekdays">
              {EN_WEEKDAYS.map((day, idx) => (
                <div key={day} className="weekday">
                  <span>{day}</span>
                  <small>{MM_WEEKDAYS[idx]}</small>
                </div>
              ))}
            </div>

            <div className="grid">
              {calendarRows.map((week) =>
                week.map((date) => {
                  const inMonth = isSameMonth(date, currentMonth);
                  const isToday = isSameDay(date, new Date());
                  const isSelected = isSameDay(date, selectedDate);
                  const detail = getMyanmarDetails(date);
                  const isoDate = toIsoDate(date);
                  const dayHolidays = inMonth ? holidaysByDate[isoDate] || [] : [];
                  const holidayTitle = dayHolidays
                    .map((holiday) => (language === 'my' ? holiday.nameMy : holiday.nameEn))
                    .join(', ');

                  return (
                    <button
                      key={isoDate}
                      type="button"
                      className={[
                        'day-cell',
                        inMonth ? '' : 'muted',
                        isToday ? 'today' : '',
                        isSelected ? 'selected' : '',
                        dayHolidays.length > 0 ? 'holiday' : '',
                      ]
                        .join(' ')
                        .trim()}
                      onClick={() => {
                        setSelectedDate(date);
                        if (!inMonth) {
                          setCurrentMonth(startOfMonth(date));
                        }
                      }}
                      title={holidayTitle}
                    >
                      <span className="day-en">{format(date, 'd')}</span>
                      <span className="day-mm">{language === 'my' ? detail.mmDayMonth : detail.enDayMonth}</span>
                      {dayHolidays.length > 0 && <span className="day-holiday-dot" aria-hidden="true" />}
                    </button>
                  );
                })
              )}
            </div>
          </section>

          <aside className="side-panel">
            <section className="selected-card">
              <h3 className="section-title">
                <HiOutlineCalendarDays aria-hidden="true" />
                {t.selectedDate}
              </h3>
              <ul>
                <li>
                  <span className="label-with-icon">
                    <HiOutlineGlobeAsiaAustralia aria-hidden="true" />
                    {t.gregorian}
                  </span>
                  <strong>{formatEnFull.format(selectedDate)}</strong>
                </li>
                <li>
                  <span className="label-with-icon">
                    <HiOutlineMoon aria-hidden="true" />
                    {t.burmeseLunarEn}
                  </span>
                  <strong>{selectedMyanmar.enText}</strong>
                </li>
                <li>
                  <span className="label-with-icon">
                    <HiOutlineMoon aria-hidden="true" />
                    {t.burmeseLunarMm}
                  </span>
                  <strong>{selectedMyanmar.mmText}</strong>
                </li>
                <li>
                  <span className="label-with-icon">
                    <HiOutlineFlag aria-hidden="true" />
                    {t.burmeseYear}
                  </span>
                  <strong>{selectedMyanmar.myanmarYear}</strong>
                </li>
                <li>
                  <span className="label-with-icon">
                    <HiOutlineStar aria-hidden="true" />
                    {t.jovian}
                  </span>
                  <strong>
                    {selectedMyanmar.jovianYear}
                    {selectedMyanmar.yearRemainder !== null
                      ? ` (${t.cycleRemainder}: ${selectedMyanmar.yearRemainder})`
                      : ''}
                  </strong>
                </li>
              </ul>
              <a
                className="source-link"
                href="https://en.wikipedia.org/wiki/Burmese_calendar"
                target="_blank"
                rel="noreferrer"
              >
                <HiOutlineLink aria-hidden="true" />
                {t.source}
              </a>
            </section>

            <section className="holiday-card">
              <h3 className="section-title">
                <HiOutlineSparkles aria-hidden="true" />
                {t.holidays}
              </h3>
              {!hasYearDataset && <p className="holiday-empty">{t.holidaysFallback}</p>}

              {monthHolidays.length === 0 ? (
                <p className="holiday-empty">{t.holidaysEmpty}</p>
              ) : (
                <ul className="holiday-list">
                  {visibleMonthHolidays.map((holiday) => (
                    <li key={holiday.id} className="holiday-item">
                      <div>
                        <strong>
                          <HiOutlineBolt aria-hidden="true" />
                          {language === 'my' ? holiday.nameMy : holiday.nameEn}
                        </strong>
                        <span>
                          {holiday.enDate} | {holiday.mmDate}
                        </span>
                      </div>
                      <em
                        className={[
                          'holiday-tag',
                          holiday.type === 'gazetted'
                            ? 'gazetted'
                            : holiday.type === 'estimated'
                            ? 'estimated'
                            : 'derived',
                        ].join(' ')}
                      >
                        {holiday.type === 'gazetted'
                          ? t.holidayGazetted
                          : holiday.type === 'estimated'
                          ? t.holidayEstimated
                          : t.holidayDerived}
                      </em>
                    </li>
                  ))}
                  {hiddenHolidayCount > 0 && (
                    <li className="holiday-item holiday-more">
                      <div>
                        <strong>
                          +{hiddenHolidayCount} {t.moreHolidays}
                        </strong>
                      </div>
                    </li>
                  )}
                </ul>
              )}

              {usedSources.length > 0 && (
                <div className="holiday-source">
                  <p>
                    <HiOutlineLink aria-hidden="true" />
                    {t.holidaySource}
                  </p>
                  <ul>
                    {usedSources.map((source) => (
                      <li key={source.id}>
                        <a href={source.url} target="_blank" rel="noreferrer">
                          {source.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </aside>
        </section>
      </main>
    </div>
  );
}

export default App;
