# Blueprint: Menopause Quiz App

## Project Overview
A highly modern, responsive single-page web application designed to help users identify menopause symptoms through an interactive quiz. The app focuses on a "Medical-Modern" and "Empathic Tech" aesthetic, providing a trustworthy and supportive user experience.

## Design & Style
- **Aesthetics:** "Medical-Modern" & "Empathic Tech", inspired by Flo Health and Clue.
- **Color Palette:**
  - Background: Soft Beige (`#FDFBF7`)
  - Accents: Sage Green (`#8BA888`)
  - Text: Dark Anthracite (`#2D3436`)
- **UI Elements:**
  - Rounded corners (2xl)
  - Ample white space
  - Typography: Serif headlines for trust, Sans-serif for readability.
- **Animations:** Framer Motion for smooth transitions between quiz steps and progress bar updates.

## Features
- **Progressive Disclosure:** Multi-step quiz flow with 5 targeted questions.
- **Interactive Questions:** Supports single-choice, multi-choice, and scale-based inputs.
- **Lead Capture:** Elegant form to collect user name and email for a "personalized hormone profile".
- **Responsive Design:** Mobile-first approach for seamless use on all devices.
- **Data Analysis Simulation:** Engaging loading state to simulate data processing.

## Current Implementation Plan
1. **Environment Setup:** Install necessary dependencies (`framer-motion`, `lucide-react`, `clsx`, `tailwind-merge`).
2. **Global Styles:** Define the custom color palette and typography in `globals.css`.
3. **Component Architecture:**
   - `QuizContainer`: Manages the overall state and flow.
   - `QuestionStep`: Dynamically renders questions based on type.
   - `LeadCapture`: Final step for user data collection.
   - `ProgressBar`: Visual indicator of quiz progress.
4. **Logic Implementation:**
   - State management for quiz answers and current step.
   - Validation for the email input in the lead capture form.
   - Mock submit handler for data logging.
5. **Polishing:** Add Framer Motion `AnimatePresence` for slide-in/out effects and a pulsing CTA button.
