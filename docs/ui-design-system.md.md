# MediVault UI Foundation: Antigravity prompt

Give Antigravity this whole document. Prepared 1 January 2027 from the product brief and the public `main` branch of DivyanshBhat/MediVault.

## 0. Your task and working rules

You are building the frontend foundation of MediVault, a family medical record app. Tagline: “Your family’s complete medical history. One tap away.” Build what this document specifies. Where it is silent, choose the plainest option and list that choice in your report. Do not fall back to a template or a generic dashboard.

### Phase 1: inspect, without changing files

1. Read `README.md`, `docs/product-specification.md`, `docs/architecture.md`, `docs/security-architecture.md` and `docs/roadmap.md`. Treat `docs/database-design.md` and `docs/database.dbml` as historical drafts.
2. Check `git status` and the current branch.
3. Locate `medivault-mobile/`. The public `main` branch did not contain it on 1 January 2027, and `docs/repository-audit.md` says no mobile app had been created. It may exist only in this local workspace.
   - If it exists, record the Expo SDK version, package manager, router root (`app/` or `src/app/`), app config, dependencies and existing screens. Preserve them.
   - If it is missing, stop and ask me. Do not scaffold a new app.
4. If the installed SDK is not 58, report it and ask. Do not upgrade or downgrade.
5. Use documentation for the installed versions. SDK 58 changed Expo Router considerably, so do not rely on memory.

### Phase 2: plan, then wait

Send me your findings, the files you will add or change, any dependency you need and your questions. **Wait for my approval before writing code.**

### Phase 3: build, in this order

Tokens and fonts, shared components, navigation shell, screens, verification.

Never commit, push, create a branch or open a pull request without my explicit permission. List any existing file you want to delete in the plan first.

## 1. What overrides what

- This document decides platforms and design. The repository docs say V1 is Android and iOS only, with web later. That has changed: this UI targets Android, iOS and desktop web from one Expo codebase. Do not edit the docs; list the lines that now conflict.
- Ignore the old `chore/initial-app-structure` branch, which proposes a separate Vite web app.
- The repository docs decide product scope and security.

## 2. Scope of this stage

**In:** design system, responsive navigation, every screen below, synthetic data held in memory, simulated workflows.

**Out:** real authentication, Supabase, FastAPI calls, database work, real file picking, uploading or downloading, camera, persistence of any kind, analytics, payments, sharing, doctor access, OCR, AI features, reminders. Do not touch `medivault-backend/`.

## 3. Design direction: the family file

MediVault is the household’s medical folder, kept in order. Paper files have name tabs and pages arranged by date. Two devices carry that idea.

1. **Folder tabs (the signature).** A patient’s name sits on a manila tab that joins directly into a manila flap holding that view’s controls or patient facts. Use this only to choose or identify a patient: the Records filter and Patient detail.
2. **The date column.** Every record row begins with its record date in a fixed column, with the day set large in the serif. People can read chronology down the left edge.

Everything else stays quiet: flat surfaces, 1 px borders, left-aligned text, steady spacing.

**Colour:** sage paper canvas, bottle green for actions, manila only for patient identity, brick for errors and destructive actions, ochre for warnings. Categories are written as words and never colour coded. This avoids the usual blue-and-white healthcare look, and it keeps red free to mean something is wrong.

**Type:** Literata for headings, record titles and date numerals. Atkinson Hyperlegible Next for everything else. Atkinson was designed for the Braille Institute to keep similar characters apart, and its zero is slashed, which matters for dates, blood groups and file sizes. Both are under the SIL Open Font License.

## 4. Prohibitions

These apply to every screen, state, splash image and icon.

- **Surfaces:** no gradients, drop shadows (`shadow*`, `elevation`, `boxShadow`), blur, liquid glass, glows, radial orbs or dot grids.
- **Colour:** no `#FFFFFF`, `#FFF` or `white` backgrounds, no neon, no rainbow accents, no generic pastel set, no purple with black.
- **Layout:** no bento grids, no row of three feature cards (this includes three patient cards), no pricing tiers, no SaaS hero, no stat tiles, no coloured left stripes, no pill shapes or large radii, no terminal styling.
- **Icons and decoration:** no Lucide, emojis, sparkles, checkmark bullets or decorative illustrations.
- **Motion:** no hover animations, animated arrows or skeleton loaders.
- **Fonts:** no Inter, Geist or Space Grotesk.
- **Copy:** no em dashes, no “it’s not X, it’s Y” construction, no all-caps labels, no small eyebrow labels above headings, no arrows appended to link text.
- **Honesty:** no testimonials, customer logos, usage statistics, invented screenshots, fake document contents or security claims. Never write “end-to-end encrypted”, “bank-grade” or “HIPAA compliant”.
- **Legal:** Terms of Service and Privacy Policy destinations must exist.

## 5. Expo SDK 58 traps

- Builds made with the iOS 27 SDK get Liquid Glass on native controls and cannot opt out. Do not use `NativeTabs`, native stack headers (set `headerShown: false` and draw your own), native toolbars or form sheets, `Switch`, native segmented controls or date pickers, `expo-glass-effect` or `expo-blur`. Leave OS surfaces such as the keyboard and autofill alone.
- Default navigation themes are near white and may add header or tab shadows. Supply a navigation theme built from the tokens and set every screen’s background.
- `Alert.alert` is not usable on web. Use the shared `ConfirmDialog`.
- With custom fonts, select the weight by font family name and do not also set `fontWeight`.
- App config: `userInterfaceStyle` is `automatic`. Splash and adaptive icon backgrounds use canvas colours, with a dark splash variant.
- If `web.output` is unset, SDK 58 defaults to `server`. Propose `single` in your plan unless the existing config says otherwise.
- On web, handle safe areas with CSS `env()` insets, and set the document background and `color-scheme` from the theme so no white shows.
- Web async routes are on by default. Check that the loading fallback matches the theme; if it cannot, turn async routes off for web.

## 6. Design tokens

All values live in `theme/`. No hex codes, font names or one-off spacing numbers in screens.

### Colour

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| canvas | #E8EBE4 | #141B18 | App background |
| surface | #F4F6F0 | #1C2521 | Panels, inputs, dialogs, navigation |
| sunken | #DDE2D8 | #0F1512 | Table head, inactive tabs, preview well |
| ink | #1B2A23 | #E7ECE3 | Primary text |
| muted | #4A5951 | #A9B6AD | Secondary text |
| line | #C3CBBE | #34433B | Dividers and panel borders |
| controlLine | #6A7A6F | #73887C | Input and control borders |
| primary | #1F4D3A | #93C2A6 | Primary action, links, active nav |
| onPrimary | #F4F6F0 | #10261B | Text on primary |
| primaryPressed | #163A2B | #7BAD90 | Pressed primary |
| primarySoft | #D3DFD3 | #26392F | Selected row, active nav fill, web hover fill |
| folder | #E8D7A6 | #4B4126 | Active patient tab and flap only |
| onFolder | #3A2E0C | #F0DFB0 | All text on folder |
| folderLine | #8C7630 | #A38F55 | Tab border; control borders inside the flap |
| danger | #93301E | #F0A08C | Errors, destructive actions |
| dangerSoft | #F2DDD6 | #3B231E | Error background |
| warning | #6E4B08 | #E3BE6A | Warning text |
| warningSoft | #F1E5C4 | #352C17 | Warning background |
| focus | #1C6585 | #7FC4DD | Keyboard focus ring only |
| scrim | rgba(15,25,20,0.55) | rgba(5,10,8,0.70) | Behind dialogs |

Theme choice is System (default), Light or Dark, held in memory only.

### Type

Load only the weights used, from `@expo-google-fonts/literata` (500, 600) and `@expo-google-fonts/atkinson-hyperlegible-next` (400, 600). Keep the splash screen up until they load, and show a system fallback if loading fails.

| Style | Family and weight | Size / line | Use |
| --- | --- | --- | --- |
| display | Literata 600 | 36 / 44 | Auth panel tagline, desktop only |
| title1 | Literata 600 | 28 / 36 | One per screen |
| title2 | Literata 600 | 21 / 28 | Section headings |
| recordTitle | Literata 500 | 17 / 24 | Record and patient names in rows |
| dateDay | Literata 500 | 22 / 26 | Date column |
| body | Atkinson 400 | 16 / 24 | Paragraphs, inputs |
| bodyStrong | Atkinson 600 | 16 / 24 | Emphasis, buttons |
| label | Atkinson 600 | 14 / 20 | Field and column labels |
| meta | Atkinson 400 | 14 / 20 | Dates, patient, category, file size |
| small | Atkinson 400 | 13 / 18 | Helper text. Nothing smaller |
| nav | Atkinson 600 | 13 / 16 | Navigation labels |

Apply `fontVariant: ['tabular-nums']` to dates, sizes, counts and table numbers. Let text scale with system settings and wrap; never fix a height that clips it.

### Space, shape, lines, motion

- Spacing: 4, 8, 12, 16, 24, 32, 48, 64.
- Radius: 0 for tables and full-width bars, 2 for small tags, 4 for controls, 6 for panels, dialogs and the top corners of folder tabs.
- Borders: 1 px. Selected or invalid controls 2 px, without shifting layout.
- Focus: 2 px `focus` outline with 2 px offset, shown for keyboard users on web.
- Control height: 48 below 1024 px wide, 40 from 1024 px. Touch targets at least 44 × 44 pt (48 × 48 dp on Android).
- Motion: press and hover change fill instantly. No transforms or transitions on hover. Only upload progress and platform screen transitions move. Respect reduced motion.

### Breakpoints and layout

Read width with `useWindowDimensions`, through one `useLayout` hook.

| Name | Width | Navigation | Page padding | Layout |
| --- | --- | --- | --- | --- |
| compact | under 600 | Bottom bar | 16 | One column |
| medium | 600 to 1023 | 88 px side rail | 24 | One column, max 720, centred |
| expanded | 1024 to 1439 | 240 px sidebar | 32 | Tables and two columns, max 1120 |
| wide | 1440 and up | 240 px sidebar | 40 | Max 1360; Records adds a 400 px detail pane |

Forms are at most 560 wide. Reading text is at most 680 wide. Check 360 px, with no horizontal page scroll.

## 7. Icons and wordmark

Use **Phosphor**, regular weight (MIT). Do not add an icon package: copy only the path data you need from `@phosphor-icons/core` into one typed file, render it with `react-native-svg`, and keep the licence notice.

Needed: `house`, `files`, `upload-simple`, `users`, `user-circle`, `funnel-simple`, `caret-left`, `caret-right`, `caret-down`, `plus`, `x`, `file-pdf`, `file-image`, `file`, `download-simple`, `trash`, `pencil-simple`, `lock-simple`, `warning-circle`, `info`, `sign-out`, `eye`, `eye-slash`.

ViewBox is 256. Sizes are 20 inline and 24 in navigation. Decorative instances are hidden from screen readers; icon-only buttons have a spoken label.

Provisional mark: a flat folder silhouette, 24 × 24, path `M2 4H10L13 7H22V20H2Z`, filled `primary`, beside “MediVault” in Literata 600.

**Allowed new dependencies:** the two font packages and, if absent, `expo-font` and `react-native-svg`, installed with `npx expo install`. Ask before anything else. No UI kit, date picker, state library or animation library.

## 8. Components

Build these and no speculative abstractions.

| Component | Responsibility and rules |
| --- | --- |
| `AppText` | Applies a type style and colour token. |
| `Icon` | Renders a named path at 20 or 24. |
| `Screen` | Safe areas, scrolling, page padding, maximum width, keyboard avoidance. |
| `ScreenHeader` | Optional back link with parent name, title1, one line of context, up to two actions. Actions wrap below the title on compact. |
| `Button` | `primary` (filled), `secondary` (surface, controlLine border), `quiet` (text only), `danger` (filled danger, canvas-coloured text). States: default, hover, pressed, focus, disabled (sunken fill, muted text), busy (label changes, for example “Saving”). Verb labels. |
| `TextField` | Visible label above, helper or error below. Error has a 2 px danger border, icon and text, and is announced. Supports password with “Show password” and multiline with character count. Placeholder is never the label. |
| `SelectField` | Custom picker: bottom panel on compact, anchored list on wider screens. Keyboard: arrows, Enter, Escape. |
| `DateField` | Three labelled inputs: day (number), month (`SelectField`), year (number). Rejects impossible and future dates. |
| `SegmentedControl` | Joined rectangles with radio semantics. Used for theme. |
| `Checkbox` | Square, radius 2, with linked label text. |
| `FolderTabs`, `FolderFlap` | Active tab uses folder fill and has no bottom border, overlapping the flap by 1 px. Inactive tabs are sunken with muted text. Tabs scroll sideways if they overflow. Tab semantics and arrow key support. |
| `RecordRow` | 56 px date column (day over short month), then title (two lines at most), then patient and category as separate text items, caret at the end. Whole row is one target. |
| `RecordTable` | Expanded and up. Columns: Date 128, Record flexible, Patient 180, Category 170, Size 96. Sunken header, 1 px row dividers, 56 px rows, selected row primarySoft. Rows are focusable and open with Enter. |
| `PatientRow` | Name, relationship and age, record count, latest record date. |
| `DetailList` | Label and value pairs: stacked on compact, two columns otherwise. |
| `DocumentPreview` | Framed well showing file icon, name, type and size, plus a state message. Never draws invented document text. |
| `UploadProgress` | 6 px square-ended bar, percentage and Cancel. |
| `ConfirmDialog` | Surface, 1 px border, radius 6, max 420, scrim. Traps focus, Escape cancels, focus returns to the trigger. Cancel gets initial focus for destructive actions. |
| `Notice` | Flat bordered bar above bottom navigation (bottom right on desktop). Success dismisses after 5 seconds; errors stay. Announced politely. |
| `StateBlock` | Loading, empty and error variants. |
| `AppNav` | One navigation definition rendered as bar, rail or sidebar. |

## 9. Navigation and routes

Keep the project’s router root. Map these routes into it, adapting file names to anything that already exists.

```text
_layout.tsx                 fonts, theme, data provider, root stack
sign-in.tsx
register.tsx
forgot-password.tsx
legal/terms.tsx
legal/privacy-policy.tsx
(app)/_layout.tsx
(app)/upload.tsx            focused full screen, outside the tabs
(app)/(tabs)/_layout.tsx    AppNav
(app)/(tabs)/index.tsx      Home, at "/"
(app)/(tabs)/records/       index, [recordId]
(app)/(tabs)/patients/      index, new, [patientId]/index, [patientId]/edit
(app)/(tabs)/account/       index, security, privacy
```

- Guard `(app)` with `Stack.Protected` using an in-memory `isPreviewSession` flag, redirecting to `/sign-in`. A reload returns to sign in. Comment in code that this is not security.
- Legal pages are reachable signed in or out.
- For custom responsive navigation, prefer the headless tabs in `expo-router/ui`. Confirm the API in the installed docs.
- Do not import from `expo-router/react-navigation` for navigator building.
- Forms with unsaved changes use `usePreventRemove` and `ConfirmDialog` (“Discard changes?”).
- On web, each route sets a document title such as “Records, MediVault”.

**Compact:** bottom bar, 64 px plus safe area, 1 px top border, five slots: Home, Records, Upload, Patients, Account. Upload is a flat filled `primary` rectangle (40 × 32, radius 4) with its label below; it does not float above the bar. The active item has `primary` icon and label and a `primarySoft` rectangle behind the icon.

**Medium:** left rail, Upload first, then the other four with icon over label.

**Expanded and wide:** sidebar with wordmark, a full-width “Upload record” button, then Home, Records, Patients. Account sits at the bottom with the account holder’s name.

## 10. Data layer and synthetic data

Screens read through a hook over a repository interface with async methods, so a FastAPI implementation can replace the in-memory one later. Make no network calls.

```ts
type RecordCategory = 'prescription' | 'lab_report' | 'scan'
  | 'discharge_summary' | 'vaccination' | 'other';

type Patient = {
  id: string; fullName: string; status: 'active' | 'inactive';
  relationship?: string; dateOfBirth?: string; // YYYY-MM-DD
  gender?: string; bloodGroup?: string; notes?: string;
};

type MedicalRecord = {
  id: string; patientId: string; title: string;
  category: RecordCategory; recordDate: string; // YYYY-MM-DD
  description?: string; fileName: string; mimeType: string;
  fileSizeBytes: number; addedAt: string;
};
```

These fields come from the product spec and the historical database draft, so treat them as provisional. Format date-only strings from their parts; `new Date('2026-11-18')` can shift a day across time zones. Display as “18 Nov 2026”.

**Account holder:** Neha Kulkarni, neha.kulkarni@example.com. She has no patient profile yet.

**Patients (2 of 3 active):**

- Sunita Kulkarni: mother, born 1961-03-12, female, B+, note “Annual review is usually in November.”
- Arjun Kulkarni: son, born 2018-08-04, male, O+.

**Records:**

| Title | Patient | Category | Record date | File |
| --- | --- | --- | --- | --- |
| Follow-up prescription | Sunita | Prescription | 2026-11-19 | JPG, 1.4 MB |
| Complete blood count | Sunita | Lab report | 2026-11-18 | PDF, 412 KB |
| Lipid profile | Sunita | Lab report | 2026-11-18 | PDF, 388 KB |
| Influenza vaccination certificate | Arjun | Vaccination | 2026-10-05 | PDF, 156 KB |
| Chest X-ray report | Sunita | Scan | 2026-09-02 | PDF, 2.1 MB |
| Eye examination prescription | Arjun | Prescription | 2026-07-21 | JPG, 940 KB |
| Outpatient consultation notes and medication review after discharge | Sunita | Other | 2026-06-28 | PDF, 610 KB |
| Discharge summary | Sunita | Discharge summary | 2026-06-14 | PDF, 860 KB |
| Dental X-ray | Arjun | Scan | 2026-04-03 | JPG, 1.8 MB |
| Thyroid function test | Sunita | Lab report | 2025-12-27 | PDF, 290 KB |

Give each a plausible file name and `addedAt` date. Add short administrative descriptions to a few. Include no diagnoses, results or medical interpretation.

## 11. Screens

Use typographic apostrophes in all UI copy.

### 11.1 Sign in, register, password recovery

**Layout.** Compact and medium: a single column, max 400, with the mark at the top, left aligned. Expanded and up: the left 44% is a solid `primary` panel with the mark at top and the tagline in `display` at bottom left, both `onPrimary`, and nothing else. The form sits in the right side on `canvas`.

Every auth screen shows a bordered note above the form: “Preview build. Accounts are simulated. Do not enter a real password.” Terms of Service and Privacy Policy links sit at the foot.

**Sign in.** Title “Sign in”. Email, password with show or hide, “Forgot password?”, primary “Sign in”, then secondary “Open sample workspace” and a link “Create an account”. A validly formatted submission opens the sample workspace. Nothing typed is stored or logged.

**Register.** Full name, email, password, confirm password, checkbox “I agree to the Terms of Service and Privacy Policy”, button “Create account”. Provisional rule: at least 8 characters, stated as helper text. Success shows “Check your email”, says that no email is sent in this preview, and links back to sign in.

**Recovery.** Email and “Send reset link”. The result is the same for any address: “If an account exists for that address, a reset link will arrive shortly.” Below it: “No email is sent in this preview.”

**Validation.** Validate on blur and on submit. Move focus to the first invalid field. Examples: “Enter your email address.”, “Enter an email address like name@example.com.”, “The passwords do not match.”

### 11.2 Home

Title “Neha’s family file”, context line “2 active profiles, 10 records”, computed from data.

```text
Neha’s family file
2 active profiles, 10 records

Recently added                All records
 19  Follow-up prescription            >
 Nov Sunita Kulkarni   Prescription
 ----------------------------------------
 18  Complete blood count              >
 Nov Sunita Kulkarni   Lab report

Family                    Manage patients
 Sunita Kulkarni   Mother, 65          >
 7 records, latest 19 Nov 2026
```

- “Recently added”: five records by `addedAt`, newest first. The date column shows the record date.
- “Family”: active patients as rows in one bordered panel. Never as cards side by side.
- Expanded and up: records on the left (flexible), Family on the right (320). Compact and medium: stacked, records first.
- There is no separate activity feed, statistics or charts. In V1 the activity would repeat “Recently added”.
- No patients: “Start with one family member”, button “Add patient”. Patients but no records: “No records yet”, button “Upload record”.

### 11.3 Patients

**List.** Title “Patients”, context “2 of 3 active profiles used”, primary “Add patient”. Active patients as `PatientRow`s in one panel. Inactive profiles sit in a collapsed “Inactive” section shown only when there are any. Expanded and up: a table with Name, Relationship, Age, Records, Latest record.

**Limit.** With three active, disable “Add patient” and show: “The free plan includes up to three active patient profiles. Deactivate a profile to add another.” Direct visits to `patients/new` show the same message. No upgrade button or pricing.

**Detail.** Back link “Patients”. A single folder tab carries the patient’s name as the screen heading and joins a flap listing relationship, date of birth and age, gender and blood group (“Not recorded” when empty). Notes follow. Then “Records” with a category filter and date-grouped rows. Actions: “Upload record” (patient preselected), “Edit”, and a danger-styled quiet action “Deactivate” at the foot.

**Add and edit.** One column, max 560. Full name (required, 100 characters), relationship, date of birth, gender (Female, Male, Another, Prefer not to say), blood group (A+, A-, B+, B-, AB+, AB-, O+, O-, Not known), notes (1000). Buttons “Add patient” or “Save changes”, and “Cancel”. Success returns to detail with a notice.

**Deactivate.** Dialog title “Deactivate Sunita Kulkarni’s profile?” Body: “The profile moves to Inactive and cannot receive new records. Existing records are kept.” Buttons “Keep active” and “Deactivate profile”. Inactive profiles and records are read only and marked “Inactive”. Do not invent reactivation; list it as an open question.

### 11.4 Medical records

**Browse.** Title “Records” with “Upload record” on medium and up. `FolderTabs`: All, then each active patient by first name (use full names if first names collide). The flap holds Category (“All categories” plus the six) and Order (“Newest first”, “Oldest first”). Patients who are inactive remain visible under All. Keep filters in URL search params.

- Compact and medium: `RecordRow`s grouped under month headings such as “November 2026”.
- Expanded: `RecordTable` with the same month groups.
- Wide: selecting a row sets `?record=id` and opens a 400 px detail pane with a close button and “Open full record”.
- No matches: “No records match these filters”, button “Clear filters”.

**Detail.** Back link “Records”, title1 with the full record title, then patient (link), category, record date, date added, file name, file type, size, and description if present. Compact: preview (4:3 well), details, actions. Expanded and up: preview on the left, 360 px details column on the right.

Preview states: loading (indicator and “Opening document”), not available in this preview (the default, worded exactly so), unsupported type, and failed with “Try again”. PDF and image records differ by icon and type label only.

“Download” shows the notice “Downloads are not available in this preview.” “Delete record” opens a dialog naming the record and patient, then removes it from memory and shows “Record deleted from sample data.” Unknown ids show “Record not found” with a link to Records.

### 11.5 Upload

One scrolling form, not a wizard. Column max 560, header with “Upload record” and a close button.

1. **Document.** Button “Choose sample document” opens a list of synthetic files: `blood-test-dec-2026.pdf` (420 KB), `prescription-photo.jpg` (1.2 MB), `full-body-scan.pdf` (12.4 MB, too large), `notes.docx` (unsupported), `connection-drop-test.pdf` (300 KB, upload fails). The chosen file shows name, type, size and “Change”.
2. **Patient.** Active patients only, preselected when arriving from a patient.
3. **Title** (required, 200), suggested from the file name and editable.
4. **Category** (required).
5. **Record date** (required, not in the future). Helper: “The date on the document.”
6. **Description** (optional, 1000).
7. Primary “Upload record”.

Provisional limits, in one config file: PDF, JPG, PNG; 10 MB. The repository has not decided these. Errors appear under the document field, for example “This file is 12.4 MB. Choose one under 10 MB.”

**Progress.** Lock the fields, simulate about three seconds, show `UploadProgress` and Cancel. Clear timers on unmount.

**Success.** Replace the form with “Record added to Sunita Kulkarni’s file”, “View record” and “Add another”. The record appears in memory everywhere.

**Failure.** “The upload did not finish. Your details are still here.” with “Try again”. The drop-test file fails each time.

No patients: replace the form with “Add a patient before uploading” and an “Add patient” button.

### 11.6 Account, settings and legal

Plain grouped rows, max 680.

- **Account:** name, email, plan (“Free, up to three active patient profiles”), all read only.
- **Appearance:** `SegmentedControl` System, Light, Dark.
- **Security:** “Change password” and “Two-step verification”, both marked “Available after sign-in is connected”.
- **Sessions:** “This device” and “Sign out”. Say that other sessions will be listed once sign-in is connected. Do not invent a device list. Sign out resets sample data and returns to sign in.
- **Privacy information:** only what is true now: sample data stays in memory, nothing is saved or sent, and it resets on reload.
- **Terms of Service and Privacy Policy:** title plus a bordered notice “Placeholder. Legally reviewed text is required before release.” Empty section headings are fine (for Privacy Policy: data collected, use, storage, retention, deletion, contact). Write no policy clauses.

## 12. Loading, empty and error states

- **Loading:** after 300 ms, an `ActivityIndicator` with text such as “Loading records”, placed where content will appear. Headers and navigation stay put.
- **Empty:** a left-aligned title2, one sentence and one action inside a bordered panel. No illustrations.
- **Error:** what failed and what to do, for example “Records could not be loaded. Try again.” Never show internal details.
- In `__DEV__` only, accept `?state=loading|empty|error` on Home, Records, Patients and record detail so each state can be reviewed.

## 13. Accessibility

- Meet WCAG 2.2 AA: 4.5:1 for text, 3:1 for control borders and focus.
- Every control has a role, name and state. Rows read as one sentence: title, patient, category, date.
- On web: semantic headings, landmarks, a skip link, logical tab order, Enter and Space activation, no keyboard traps.
- Never signal meaning by colour alone.
- Announce errors, notices and upload milestones.
- At 200% text size, layouts reflow and nothing is clipped. Check that the system fallback font renders Devanagari names, since these two fonts lack it.

## 14. Code organisation

Follow existing conventions. Otherwise:

```text
theme/                tokens, type styles, ThemeProvider
components/ui/        controls, feedback, icons
components/records/   rows, table, preview, upload progress
components/patients/  rows, folder tabs
components/nav/       AppNav
data/                 types, repository, sample data
lib/                  format, validation, useLayout
config/               upload limits
```

Strict TypeScript, no `any`, `StyleSheet.create` with theme values, platform files only where behaviour truly differs. No secrets, environment keys, storage of credentials, or logging of form values.

## 15. Verify and report

Run and show the results of:

1. `npx tsc --noEmit`
2. `npx expo install --check` and `npx expo-doctor`
3. `npx expo export --platform web`
4. A source search for `#fff`, `'white'`, `shadow`, `elevation`, `gradient`, `lucide`, `NativeTabs`, `expo-glass-effect`, `expo-blur`, `Alert.alert` and the U+2014 character.
5. If you have a browser tool, check web at 360, 430, 768, 1280 and 1680 px in both themes, then by keyboard only. Capture screenshots and fix what differs from this document.
6. Check Android and iOS if a simulator or device is available.

**Done means:** every route works in both themes; upload success and both kinds of failure can be demonstrated; patient limit, deactivate and delete work on sample data; checks pass; no prohibited pattern appears.

**Final report:** files changed, dependencies added, check results, what you did **not** test, every deviation from this document, and open questions (including upload limits, reactivation, provisional fields and documentation updates). Do not claim something works unless you ran it. Do not commit or push.
