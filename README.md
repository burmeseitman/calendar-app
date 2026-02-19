# Myanmar Bilingual Calendar

A React-based bilingual calendar web app with English and Burmese date display, Myanmar lunisolar conversion, holiday listing, and light/dark mode.

## Screenshot

![Myanmar Bilingual Calendar Screenshot](docs/screenshot.jpg)

## Features

- English + Burmese date labels in monthly calendar view
- Myanmar lunisolar date conversion via `myanmar-calendar`
- Selected-date detail panel (Gregorian, Myanmar lunisolar, Myanmar year, Jovian cycle)
- Monthly Myanmar holidays panel
- Holiday highlighting in calendar date cells
- Light / dark mode toggle
- Responsive layout for desktop and mobile
- Styled UI with icons using `react-icons`

## Holiday Data Model

The app uses two layers of holiday data:

1. Curated year datasets in `src/data/myanmarGazettedHolidays.js`
2. Fallback derived rules for years not curated

Curated years currently included:

- 2024
- 2026
- 2027 (estimated)

## Data Sources

- Myanmar MOFA public holidays: https://www.mofa.gov.mm/about-myanmar/public-holidays/
- ASEAN-Japan Centre: https://www.asean.or.jp/en/learn-about-asean-japan/public-holidays-myanmar/
- PublicHolidays.asia (2027 estimated): https://publicholidays.asia/myanmar/2027-dates/
- Burmese calendar reference: https://en.wikipedia.org/wiki/Burmese_calendar

## Getting Started

```bash
npm install
npm start
```

Open `http://localhost:3000`.

## Scripts

- `npm start` - start dev server
- `npm test` - run tests
- `npm run build` - create production build

## License

MIT License. See `LICENSE`.
