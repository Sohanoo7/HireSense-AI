# Verification

Verified on 31 December 2026 in an isolated Linux test sandbox using Node 22 and Python 3.12.

| Check | Result |
|---|---|
| Backend Pytest | 10 passed; no failures |
| Ownership regression | Two recruiters; cross-account list/read/delete, matching, interview and dashboard endpoints checked |
| Alembic migration | Fresh SQLite database upgraded to head (0002) |
| Frontend lint | Completed with 1 warning, 0 errors |
| Vite production build | Passed |
| Frontend dependency audit | npm audit fix applied; verify with npm audit |
| Live Gemini | Not tested; no API key configured |
| PostgreSQL migration | Not tested |
| Browser | Live signup and dashboard rendered; job form opened and filled, but browser connection ended during submission |

The free hosted instance uses disposable SQLite; use only synthetic data. The tests do not prove resistance to all attacks.

## Live deployment verification

- Frontend: HTTP 200, correct API base URL in bundle, synthetic-data notice present.
- Render API: HTTP 200 readiness, HTTP 401 for anonymous protected API, exact-origin CORS preflight HTTP 200.
- Registration and login worked with two fictional accounts. Duplicate signup returned 409 and wrong password returned 401.
- TXT, PDF and DOCX synthetic resumes were parsed and fetched. Unsupported upload returned 415 and malformed PDF returned 400.
- Job creation, matching, saved results, fallback resume analysis and fallback interview questions returned 200. All three matching scores were in range.
- A second recruiter saw no records or metrics and received 404 when attempting another recruiter's candidate, job, matching or interview access.
- The three test candidates and test job were deleted successfully. Synthetic accounts can remain until the disposable database resets; the browser job submission outcome could not be observed.
- Live browser signup succeeded. An average-score rendering defect (the percent string was parsed as a number) was fixed in a follow-up commit. Final browser regression remains open.

Use only fictional data. Real Gemini inference and managed PostgreSQL are not yet verified.

## Continuous integration

[GitHub Actions quality run](https://github.com/Sohanoo7/HireSense-AI/actions/runs/52949491866) succeeded on the final code revision: fresh SQLite migration, 10 backend tests, frontend lint/build, and npm audit with zero vulnerabilities. The percentage/error-message fix was included in this checked revision.
