> Current implementation record — 2026-11-29 (America/Toronto): Phone-sized controls and readable labels are implemented. No physical-device screen-reader or formal WCAG compliance claim is made. Automated accessibility scans and final small-screen verification are pending.

# 04 | Accessibility checklist & report template

**DRAFT — untested.** Target WCAG 2.2 AA where applicable; targeted checks are not a formal compliance certification. Both independently deployed surfaces must be included in the final report, in English and Spanish and light/dark mode.

| Check | Method & acceptance | Observed / evidence |
|---|---|---|
| A01 Mobile reflow | 320 CSS px width, portrait/landscape; no page-wide horizontal scroll; complex tables have an accessible alternative | Pending |
| A02 Zoom | 200% browser zoom; controls and content remain usable | Pending |
| A03 Keyboard | Tab/Shift+Tab, Enter, Space, Escape; logical order, skip link, no trap; complete primary task | Pending |
| A04 Focus | Clearly visible focus in both themes; modal focus managed and restored; sticky bars do not obscure focus | Pending |
| A05 Contrast | Measure text: 4.5:1 ordinary, 3:1 large text; meaningful non-text controls/focus 3:1 where applicable | Pending |
| A06 Screen reader | VoiceOver/Safari or TalkBack/Chrome; headings, landmarks, buttons and fields have names; errors read; record exact test device | Pending |
| A07 Dynamic status | Announce save success/error and shortage/status changes with appropriate live regions; no repeated intrusive announcements | Pending |
| A08 Forms | Explicit labels, units, instructions and errors associated with fields; preserve entered values | Pending |
| A09 Touch | Aim for 44x44 CSS px touch controls; do not rely on tiny map targets or drag-only actions | Pending |
| A10 Icons / charts | Status has text as well as colour; chart equivalent data table; descriptive accessible labels | Pending |
| A11 Map fallback | Zone list works without map, coordinates or tiles; no mandatory map gestures | Pending |
| A12 Language | Correct document lang; translated labels, errors and status; local number/date formatting; avoid untranslated keys | Pending |
| A13 Motion | Honor reduced-motion preference; no flashing or auto-moving content | Pending |
| A14 Connectivity | Throttle or disconnect; offline/failed save status, preserve draft and retry, readable cached guidance | Pending |
| A15 Install and links | Open from phone without installation; install controls where supported; meaningful links and clear external navigation | Pending |
| A16 Automated scan | axe or equivalent on key pages; record critical/serious issues and fixes; manual tests still required | Pending |
| A17 Research content | Date, source, evidence/proposal labels and Unknown values read sensibly; research-only status prominent | Pending |

## Evidence record
For every check: surface, route, theme, language, device/browser/version, assistive technology/version, steps, observed result, severity, screenshot/log, fix and retest status. Mark untested devices as NOT RUN. A desktop viewport emulator is not proof of a physical iPhone or Android test. Report any limitations on maps, installability, assistive technology or weak connection. Keep notes human-readable and avoid collecting user data.
