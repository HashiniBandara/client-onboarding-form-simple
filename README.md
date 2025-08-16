# Client Onboarding – Next.js + RHF + Zod

## Setup
1. `npm i`
2. Create `.env.local`:
3. `npm run dev`

## Tech
- Next.js (App Router)
- React Hook Form + Zod (`@hookform/resolvers/zod`)
- Tailwind CSS

## Notes
- Inline validation errors; keyboard navigable; visible focus states.
- Services are checkboxes; native date input.
- Submit disabled while submitting; values persist on validation errors.
- On 2xx, show success summary; on error, show a top notice.

## Bonus
- Pre-fill `?service=UI%2FUX`
- `npm test` to run Zod schema tests (Vitest).
