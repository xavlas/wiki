# Tasks: Insurance Quote Application

**Input**: Design documents from `/specs/001-insurance-quote/`  
**Prerequisites**: ✅ plan.md, spec.md, research.md, data-model.md, contracts/  
**Tests**: Included (unit, component, E2E) - recommended but optional  
**Organization**: Tasks grouped by user story for independent implementation

## Format: `- [ ] [ID] [P?] [Story?] Description`

- **[ID]**: T001-T0XX Sequential task identifier in execution order
- **[P]**: Can run in parallel (different files, no interdependencies)
- **[Story]**: US1, US2, US3, US4 maps to user story priority
- **File paths**: Relative to `frontend/` directory

---

## Phase 1: Setup & Project Initialization

**Purpose**: Create Vue 3 + Vite project structure and dependencies

- [ ] T001 Initialize Vite + Vue 3 project in `frontend/` with TypeScript template
- [ ] T002 [P] Install core dependencies: vue@3, pinia, axios, zod, date-fns in `frontend/package.json`
- [ ] T003 [P] Install dev dependencies: vite, vitest, @vue/test-utils, cypress, @vitejs/plugin-vue in `frontend/package.json`
- [ ] T004 [P] Install styling: tailwindcss, postcss, autoprefixer in `frontend/package.json`
- [ ] T005 Configure `frontend/vite.config.ts` with Vue 3 plugin, TypeScript paths, and dev server proxy
- [ ] T006 [P] Configure `frontend/vitest.config.ts` for unit test runner
- [ ] T007 [P] Configure `frontend/tailwind.config.js` with theme extensions and content paths
- [ ] T008 [P] Configure `frontend/tsconfig.json` with strict mode and path aliases
- [ ] T009 Create `frontend/.env.development` with API URL configuration
- [ ] T010 [P] Create essential directories: `src/{components,services,stores,models,pages}`, `tests/{unit,component,e2e}`
- [ ] T011 Create `frontend/README.md` with project overview and development workflow

---

## Phase 2: Foundational Models & Infrastructure

**Purpose**: Core TypeScript interfaces and state management - BLOCKS all user stories

**⚠️ CRITICAL**: Must complete before any user story implementation begins

### TypeScript Models

- [ ] T012 [P] Create vehicle interface in `src/models/Vehicle.ts` with make, model, year, type, condition, primaryUse fields
- [ ] T013 [P] Create driver interface in `src/models/Driver.ts` with age, location, yearsLicensed, licenseStatus fields
- [ ] T014 [P] Create coverage interface in `src/models/Coverage.ts` with liability, comprehensive, collision, deductible fields
- [ ] T015 [P] Create money interface in `src/models/Money.ts` with amount, currency, formatted fields
- [ ] T016 [P] Create quote interface in `src/models/Quote.ts` with id, referenceNumber, premium, breakdown, status, timestamps
- [ ] T017 [P] Create customer contact interface in `src/models/CustomerContact.ts` with email, phone, preferredContactMethod, requestAssistance
- [ ] T018 Export all models from `src/models/index.ts` barrel file

### Validation & Services Infrastructure

- [ ] T019 Create `src/services/validation.ts` with validator for age (16-99), location codes (US/CA states), vehicle years
- [ ] T020 [P] Create `src/services/quoteApi.ts` with Axios instance, base configuration, error handling wrapper
- [ ] T021 Create `src/services/quoteCalculator.ts` with flat-rate premium calculation logic (base rates by coverage type)
- [ ] T022 Create `src/services/eligibility.ts` with eligibility gate checks (age, license status, violations/accidents limits)

### State Management (Pinia Store)

- [ ] T023 Create `src/stores/quoteStore.ts` with state: currentQuote, formData, validationErrors, isLoading, error messages
- [ ] T024 Create Pinia getters: quoteSummary(), formProgress(), eligibilityStatus(), canGenerateQuote(), hasValidationErrors()
- [ ] T025 [P] Create Pinia actions: setFormField(), validateField(), resetQuote(), clearErrors()
- [ ] T026 Create Pinia action: generateQuote() - calls API and updates state with response or errors

### Base Components

- [ ] T027 [P] Create `src/components/FormField.vue` reusable component with label, input, error message, validation feedback
- [ ] T028 [P] Create `src/components/ErrorMessage.vue` component for displaying validation and API errors

**Checkpoint**: Foundation complete - all user stories can now proceed in parallel

---

## Phase 3: User Story 1 - Get an Instant Insurance Quote (Priority: P1) 🎯 MVP

**Goal**: Users can enter basic information and receive an instant quote price with breakdown  
**Independent Test**: User can submit form → receive quote → see premium amount displayed with reference number

### Implementation: Core Quote Display & Generation

- [ ] T029 [P] [US1] Create `src/components/QuoteDisplay.vue` component showing: quote ID, reference number, premium amount, breakdown details, expiration date
- [ ] T030 [P] [US1] Create `src/components/QuoteBreakdown.vue` sub-component for premium breakdown table (baseRate, liability, comprehensive, collision, adjustments, total)
- [ ] T031 [P] [US1] Create `src/types/QuoteResponse.ts` with API response parsing and transformation logic
- [ ] T032 [US1] Implement quote display formatting in `src/services/quoteFormatter.ts` - format premium as currency, format dates as readable strings
- [ ] T033 [US1] Integrate QuoteDisplay into main flow - show after successful quote generation
- [ ] T034 [US1] Add loading state display during quote calculation (spinner/progress indicator)
- [ ] T035 [US1] Add error handling for quote generation failures with user-friendly messages and retry button

### Tests: Quote Generation & Display (Optional - run via Vitest/Cypress)

- [ ] T036 [P] [US1] Create unit test in `tests/unit/quoteCalculator.test.ts` for flat-rate calculation logic
- [ ] T037 [P] [US1] Create component test in `tests/component/QuoteDisplay.test.ts` for quote display rendering
- [ ] T038 [P] [US1] Create Cypress E2E test in `tests/e2e/quote-generation.cy.ts` - full flow: fill form → submit → see quote displayed

**Checkpoint**: User Story 1 complete and testable - users can generate and view quotes

---

## Phase 4: User Story 2 - Auto Insurance Quote Form (Priority: P1)

**Goal**: Users can enter vehicle, driver, and coverage information through guided multi-step form  
**Independent Test**: User can enter all required fields → form validates → submit successful → quote ready

### Vehicle Information Section

- [ ] T039 [P] [US2] Create `src/components/VehicleSection.vue` form component with fields: make, model, year, type, primaryUse, condition
- [ ] T040 [P] [US2] Add vehicle form validation: required fields, year range (1980-2027), type enum validation
- [ ] T041 [P] [US2] Add vehicle field help text/tooltips explaining each field purpose

### Driver Information Section

- [ ] T042 [P] [US2] Create `src/components/DriverSection.vue` form component with fields: age, location (state dropdown), yearsLicensed, licenseStatus
- [ ] T043 [P] [US2] Add driver form validation: age 16-99, years licensed ≤ age-16, valid state codes, license status enum
- [ ] T044 [P] [US2] Add optional accident/violation fields (not blocking) with explanatory text

### Coverage Selection Section

- [ ] T045 [P] [US2] Create `src/components/CoverageSelector.vue` component showing coverage options in card/radio format
- [ ] T046 [P] [US2] Implement liability tier selection: 15/30, 25/50, 50/100, 100/300 (default: 25/50)
- [ ] T047 [P] [US2] Implement optional comprehensive/collision selection with deductible choice (250/500/1000)
- [ ] T048 [P] [US2] Add real-time premium estimate display as user selects coverage options

### Form Integration

- [ ] T049 [US2] Create `src/components/QuoteForm.vue` main form component that orchestrates VehicleSection, DriverSection, CoverageSelector
- [ ] T050 [US2] Add form progress indicator showing: Step 1/3 Vehicle → Step 2/3 Driver → Step 3/3 Coverage → Submit
- [ ] T051 [US2] Implement form state management via Pinia quoteStore - sync form data as user types
- [ ] T052 [US2] Add form submission handler that validates all sections, triggers eligibility check, then calls quote generation

### Form Validation & Error Handling

- [ ] T053 [US2] Implement comprehensive form validation in `src/services/formValidator.ts` - validate all fields before submission
- [ ] T054 [US2] Show field-level error messages for invalid inputs (red text, validation icon)
- [ ] T055 [US2] Handle ineligibility errors (402 response) with clear message explaining rejection reason (age, license status, violation history)
- [ ] T056 [US2] Add form reset button to clear all entries and start over

### Tests: Form Input & Validation (Optional)

- [ ] T057 [P] [US2] Create component test in `tests/component/VehicleSection.test.ts` for vehicle form validation
- [ ] T058 [P] [US2] Create component test in `tests/component/DriverSection.test.ts` for driver form validation
- [ ] T059 [P] [US2] Create component test in `tests/component/CoverageSelector.test.ts` for coverage selection
- [ ] T060 [US2] Create Cypress E2E test in `tests/e2e/form-filling.cy.ts` - fill complete form, verify all validations work

**Checkpoint**: User Stories 1 & 2 complete - users can fill form and generate quotes

---

## Phase 5: User Story 3 - View Quote History (Priority: P2)

**Goal**: Users can access and search their previously generated quotes  
**Independent Test**: Generate multiple quotes → retrieve via quote history → filter/search works

### Quote History Display

- [ ] T061 [P] [US3] Create `src/components/QuoteHistory.vue` component displaying list of previous quotes
- [ ] T062 [P] [US3] Create `src/components/QuoteHistoryCard.vue` sub-component for each quote: ref number, date, premium, vehicle make/model
- [ ] T063 [P] [US3] Implement local storage or IndexedDB persistence in `src/services/quoteStorage.ts` for storing quote history
- [ ] T064 [US3] Add "View Details" button on each history card that displays full quote breakdown (reuses QuoteDisplay component)
- [ ] T065 [US3] Add "Generate Similar Quote" button that pre-fills form with previous quote data

### Search & Filter

- [ ] T066 [US3] Add date range filter: search quotes by date range (e.g., last 7 days, last 30 days, custom range)
- [ ] T067 [US3] Add premium range filter: search by price range (min/max premium amounts)
- [ ] T068 [US3] Add vehicle type filter: filter by vehicle make/model from history
- [ ] T069 [US3] Implement sort options: by date (newest/oldest), by premium (highest/lowest)

### Navigation & Integration

- [ ] T070 [US3] Create main navigation showing "New Quote" and "Quote History" tabs
- [ ] T071 [US3] Display quote count in history tab label (e.g., "History (5)")
- [ ] T072 [US3] Show empty state message when no quote history exists (encouraging user to create first quote)
- [ ] T073 [US3] Sync quote history across browser tabs if user has multiple tabs open

### Tests: Search & Retrieval (Optional)

- [ ] T074 [P] [US3] Create unit test in `tests/unit/quoteStorage.test.ts` for storing/retrieving quotes from local storage
- [ ] T075 [US3] Create component test in `tests/component/QuoteHistory.test.ts` for filter and sort functionality
- [ ] T076 [US3] Create Cypress E2E test in `tests/e2e/quote-history.cy.ts` - generate quotes → view history → filter works

**Checkpoint**: User Stories 1, 2 & 3 complete - full MVP feature set with history tracking

---

## Phase 6: User Story 4 - Request Personal Assistance (Priority: P3)

**Goal**: Users can request contact from insurance representative for quote support  
**Independent Test**: After viewing quote, user clicks assistance → form appears → submission recorded

### Assistance Request Interface

- [ ] T077 [P] [US4] Create `src/components/AssistanceRequest.vue` component with form fields: full name, email, phone, preferred contact method
- [ ] T078 [P] [US4] Create `src/components/CallbackTimeSelector.vue` sub-component for selecting preferred callback time (morning/afternoon/evening)
- [ ] T079 [US4] Add "Request Assistance" button on QuoteDisplay component (appears after quote generation)
- [ ] T080 [US4] Implement modal/dialog to show AssistanceRequest form when button clicked

### Assistance Form Handling

- [ ] T081 [US4] Implement form validation for email (RFC 5322 format), phone (E.164 format with +1)
- [ ] T082 [US4] Create `src/services/assistanceService.ts` to POST assistance request to backend
- [ ] T083 [US4] Add quote reference number association to assistance request
- [ ] T084 [US4] Show success message after submission ("Request received - we'll contact you soon")
- [ ] T085 [US4] Store assistance request data in local state or backend for potential CRM integration

### Tests: Assistance Submission (Optional)

- [ ] T086 [P] [US4] Create component test in `tests/component/AssistanceRequest.test.ts` for form validation
- [ ] T087 [US4] Create Cypress E2E test in `tests/e2e/assistance-request.cy.ts` - get quote → click assistance → submit form → confirm success

**Checkpoint**: All user stories complete - MVP feature set + assistance capture

---

## Phase 7: UI/UX Polish & Comprehensive Testing

**Purpose**: Polish, accessibility, performance, and complete test coverage

### Styling & Layout

- [ ] T088 [P] Create `src/style.css` with global Tailwind setup and custom brand colors
- [ ] T089 [P] Create `src/App.vue` root component with navigation layout (header, main content, footer)
- [ ] T090 [P] Create `src/pages/QuotePage.vue` page component orchestrating QuoteForm and QuoteHistory
- [ ] T091 Implement responsive design breakpoints for mobile (sm), tablet (md), desktop (lg) using Tailwind classes
- [ ] T092 Add success/error toast notifications using Vue component pattern in `src/components/Toast.vue`
- [ ] T093 Create consistent button and input styling throughout application using tailwind utilities

### Accessibility & WCAG Compliance

- [ ] T094 [P] Add ARIA labels and roles throughout form components for screen reader support
- [ ] T095 [P] Ensure color contrast ratios ≥4.5:1 for all text using Tailwind colors
- [ ] T096 [P] Implement keyboard navigation: Tab through form fields, Enter to submit, Escape to close modals
- [ ] T097 Verify focus indicators visible on all interactive elements
- [ ] T098 Add semantic HTML elements: `<form>`, `<fieldset>`, `<legend>`, `<button>`, `<input>`
- [ ] T099 Test with screen reader (axe DevTools, WAVE) for accessibility issues

### Performance Optimization

- [ ] T100 [P] Configure Vite production build with code splitting for lazy-loaded routes
- [ ] T101 [P] Optimize bundle size: verify <3MB total, <1.5MB JavaScript minified+gzipped
- [ ] T102 Implement image optimization (if any images used)
- [ ] T103 Add performance metrics in browser DevTools to verify <2s load time, <500ms quote calculation
- [ ] T104 Profile Pinia store and Vue component render performance with Vue DevTools

### Testing - Addition Unit Tests

- [ ] T105 [P] Create unit tests in `tests/unit/validation.test.ts` for all validation functions
- [ ] T106 [P] Create unit tests in `tests/unit/eligibility.test.ts` for eligibility gate logic
- [ ] T107 [P] Create unit tests in `tests/unit/quoteFormatter.test.ts` for currency and date formatting

### Testing - API Integration & E2E

- [ ] T108 Create `tests/e2e/complete-flow.cy.ts` E2E test: new quote → form filling → quote display → history → assistance request
- [ ] T109 Create `tests/e2e/error-handling.cy.ts` E2E test: validation errors, ineligibility, API failures, recovery
- [ ] T110 Create mock API server in `tests/e2e/api-mock.ts` for Cypress tests (or use Cypress intercepts)

### Documentation & Setup

- [ ] T111 [P] Update `frontend/README.md` with: Setup instructions, available npm scripts, file structure explanation
- [ ] T112 [P] Add JSDoc comments to all exported functions and Vue component prop definitions
- [ ] T113 Create `frontend/.env.example` template for environment variables
- [ ] T114 Validate your `frontend/quickstart.md` section from specs works end-to-end by following it fresh

### Backend Integration (Optional - Only if Backend Built)

- [ ] T115 Replace mock quote calculation in `src/services/quoteCalculator.ts` with real API call in `src/services/quoteApi.ts`
- [ ] T116 Update `src/services/quoteApi.ts` to match contract in `/specs/001-insurance-quote/contracts/quote-api.md`
- [ ] T117 Implement error handling for API failures: 400 (validation), 422 (ineligibility), 500 (server)
- [ ] T118 Add request/response logging to `src/services/quoteApi.ts` for debugging

### Code Quality & Cleanup

- [ ] T119 [P] Run eslint across all TypeScript files, fix linting issues
- [ ] T120 [P] Run Prettier formatting across all Vue and TS files
- [ ] T121 Remove unused dependencies and dead code identified during development
- [ ] T122 Add missing types and resolve all TypeScript strict mode warnings

### Final Validation

- [ ] T123 Verify all success criteria from spec.md are met:
  - Users can generate quote in <5 minutes ✓
  - Quote calculation <500ms ✓
  - Form validation 100% accurate ✓
  - Mobile responsive ✓
  - Accessible (WCAG 2.1 AA) ✓
- [ ] T124 Cross-browser testing: Chrome, Firefox, Safari, Edge on desktop and mobile
- [ ] T125 Performance audit: Lighthouse score ≥90 for Performance, Accessibility, Best Practices

**Checkpoint**: Production-ready application with comprehensive testing and documentation

---

## Phase 8: Deployment & Documentation (Optional)

- [ ] T126 Build production bundle: `npm run build` - verify output in `dist/` directory
- [ ] T127 Deploy frontend to hosting (Vercel, Netlify, GitHub Pages) - add deployment instructions to README
- [ ] T128 Setup CI/CD pipeline (GitHub Actions) to run tests and build on every push
- [ ] T129 Create architecture diagram in `docs/architecture.md` showing component relationships
- [ ] T130 Create deployment guide in `docs/deployment.md` for team members

---

## Dependencies & Execution

### Phase Dependencies

```
Phase 1: Setup
    ↓
Phase 2: Foundational (BLOCKS all user stories)
    ↓
Phase 3: User Story 1 (P1)  ←→  Phase 4: User Story 2 (P1)
    ↓                            ↓
Phase 5: User Story 3 (P2)  ←→  Phase 6: User Story 4 (P3)
    ↓
Phase 7: Polish & Testing
    ↓
Phase 8: Deployment (Optional)
```

### Parallel Opportunities

**Phase 1** (Setup): T001-T011
- All T002-T010 marked [P] can run in parallel
- T011 can start immediately (independent docs)

**Phase 2** (Foundational): T012-T026
- T012-T018: All models [P] - run in parallel
- T019-T022: Services [P] - run in parallel (no interdependencies)
- T023-T026: Store compilation after models complete
- Once T018 done, can proceed to Pinia work

**Phase 3** (US1): T029-T038
- T029-T031, T034 [P] - all components independent
- T032-T033, T035: Can follow component completion
- Tests T036-T038 [P] - all can run in parallel

**Phase 4** (US2): T039-T060
- T039-T040, T042-T043, T045-T047 [P] - all section components parallel
- T044, T048, T049-T052: Form orchestration after sections complete
- T053-T056: Validation after form structure steady
- Tests T057-T060 [P] - all can run in parallel

**Phase 5** (US3): T061-T076
- T061-T062, T063, T066-T069 [P] - display and history parallel
- T064-T065, T070-T073: Integration after display ready
- Tests T074-T076 [P] - all can run in parallel

---

## MVP Suggested Scope

**For rapid MVP delivery**, focus on and complete:

1. **Phase 1**: Setup (T001-T011)
2. **Phase 2**: Foundational (T012-T026) - **CRITICAL**
3. **Phase 3**: User Story 1 (T029-T035) - quote generation & display
4. **Phase 4**: User Story 2 (T039-T056) - form input
5. **Phase 7** (Partial): T088-T104 - core UI/UX and styling

**Stop after Phase 4, run through tests, deploy**. This gives users:
- ✅ Ability to enter auto insurance info
- ✅ Instant quote generation
- ✅ Quote display with breakdown
- ✅ Mobile-responsive UI
- ✅ Form validation

**Then add incrementally**:
- Phase 5 (US3): Quote history tracking
- Phase 6 (US4): Assistance capture
- Phase 7 (Complete): Full testing suite, accessibility, performance

---

## Notes

- [P] = Parallelizable (different files/components, no sync dependencies)
- [US1-4] = Traceability to feature spec user stories
- All front-end file paths shown relative to `frontend/` directory
- Backend API not included here; if creating backend, add parallel backend task phases
- Tests marked optional - include if using TDD; recommended for production code
- Verify each phase checkpoint before proceeding to prevent cascading rework
- Commit after each major task or logical group (e.g., after form components complete)
