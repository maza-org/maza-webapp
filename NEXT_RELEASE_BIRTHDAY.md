# Next release: self-assessment birthday prerequisite

2 December 2026. Applies to Android/iOS source; no native build or store submission performed by this change.

- Missing, malformed, impossible or future birthday shows a focused prerequisite prompt before chat/manual assessment actions.
- Add birthday opens CompleteBirthDate. PATCH sends only dob, waits for server confirmation, refreshes local user and returns to assessment.
- Agora nao opens Main without falsely setting assessmentDone. Existing eligibility rules remain unchanged.
- Existing backend stage profile_required is handled as a prerequisite, not appended repeatedly to chat.
- Greeting only starts for a focused assessment with valid birthday; prevents duplicate greeting when profile update reaches a hidden screen.
- Date picker confirms the displayed/clamped day when month changes.
- Shared web implementation synchronized after baseline comparison. Six focused tests and TypeScript pass in both repositories. Synthetic browser flow covered missing DOB, cancel/home, failed save, successful retry, calendar selection, automatic return and phone-width layout. Final fixture counted one birthday patch and one chat call.
- Physical Android/iOS device acceptance remains pending for next native release.
- Rollback this scoped source change, retaining prior release. No database/schema/age eligibility changes.
