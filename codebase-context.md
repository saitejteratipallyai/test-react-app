# Test React App — Bug Fix Demo

## Overview
A simple single-page web app used to demonstrate the Bug Fix Verification Agent. Served as static HTML on `http://localhost:3000`.

## Tech Stack
- Vanilla HTML/CSS/JavaScript (no framework)
- Static file server (`npx serve public`)
- Playwright for testing

## Key File
- `public/index.html` — The entire app lives here. Contains counter, dropdown, and form components.

## Components

### Counter
- Displays a numeric count (starts at 0)
- Buttons: increment (+), decrement (-), reset
- **data-testid attributes:**
  - `counter-value` — displays the current count
  - `counter-increment` — the + button
  - `counter-decrement` — the - button
  - `counter-reset` — the reset button

### Dropdown
- A toggle dropdown menu with 3 options
- **data-testid attributes:**
  - `dropdown-toggle` — button to open/close
  - `dropdown-menu` — the menu container
  - `dropdown-item-1`, `dropdown-item-2`, `dropdown-item-3` — menu items
  - `dropdown-selected` — shows selected value

### Contact Form
- Name, email, message fields with submit
- **data-testid attributes:**
  - `form-name`, `form-email`, `form-message` — input fields
  - `form-submit` — submit button
  - `form-result` — success/error message

## Dev Server
```bash
npx serve public -l 3000
```
Runs on `http://localhost:3000`
