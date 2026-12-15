# Your ZIP Code Shouldn’t Decide Your Future

An interactive, roughly five-minute explorable about how time, money, and school access can shape which opportunities a student can take. Ari and Sam are fictional 16-year-olds with equal motivation and ability. Visitors predict an outcome, change housing and commute assumptions, try activities, and combine three policy ideas under a limited illustrative budget.

**Status:** local project and public source repository; the website has not been deployed or submitted.

## Stack and local setup

- Plain HTML, CSS, and JavaScript modules. No framework, dependency install, account, generated image, or audio is required.
- Python 3 serves the files locally. Node.js runs the calculation tests.

```bash
npm run dev
```

Open `http://localhost:4173/`. Stop the server with Ctrl+C. Run `npm test` to check the calculations. The site is static, so there is no build step.

## What to edit

| File | Purpose |
| --- | --- |
| `index.html` | Story, chapter order, explanations, and source links |
| `styles.css` | Type, colors, layout, responsive design, and data graphics |
| `src/model.js` | Starting assumptions and pure calculations |
| `src/app.js` | Interaction state and page rendering |
| `tests/model.test.js` | Calculation checks |

The fastest way to make the project your own is to revise the story in `index.html` and the starting values in `BASE_STUDENTS` in `src/model.js`. The **Model notebook** on the page lets you try values before changing code.

## Model assumptions and limits

All scenario amounts, opportunity requirements, public budget points, rollout times, and policy effects are **illustrative assumptions**. They are visible in the interface and editable in the Model notebook. They are not estimates for a real ZIP code, causal effects, or forecasts.

- **Flexible time per week:** `168 − sleep (56) − school (35) − study (10) − meals/personal care (21) − responsibilities − paid work − (one-way commute ÷ 60 × 2 × 5)`. A negative remainder displays as zero plus an overflow note.
- **Monthly household cushion:** after-tax income minus housing, other essentials, and transport. It omits debt, savings, taxes already withheld, irregular bills, and many other costs.
- **Weekly activity support:** a separate family assumption. It is not automatically derived from the household cushion. This keeps a household budget from being mistaken for a guaranteed student allowance.
- **Opportunity access:** an activity is marked possible when flexible hours and weekly support meet its fictional requirements and its needed school resource is available. “Possible” is not a prediction of participation, achievement, admission, or earnings.
- **Policy scenarios:** selected changes apply to Sam after the stated illustrative rollout. Housing changes Sam’s rent, transit changes Sam’s commute and transport cost, and school funding makes the lab and advisor available. The site does not estimate how likely those changes are or how many other people benefit. Budget points are a made-up constraint, not government cost estimates.

The model leaves out safety, health, discrimination, disability, social networks, housing-market feedback, and many other factors. There is intentionally no composite opportunity score or lifetime-earnings prediction. Change an assumption to see how the conclusion changes.

## Evidence used for context

The sources below support the **types of conditions** discussed. They do not supply Ari and Sam’s fictional values or the simulated policy effects.

1. [U.S. Census Bureau, American Community Survey table B25106](https://data.census.gov/table/ACSDT1Y2024.B25106): housing costs as a share of household income.
2. [U.S. Census Bureau, American Community Survey table B08303](https://data.census.gov/table/ACSDT1Y2023.B08303): one-way travel time to **work** for commuters. The explorable’s school commute values are invented; this table is not treated as a student commute dataset.
3. [National Center for Education Statistics, district finance report for FY 2023](https://nces.ed.gov/use-work/resource-library/report/first-look-ed-tab/revenues-and-expenditures-public-elementary-and-secondary-school-districts-school-year-2022-23): school district revenues and expenditures.
4. [U.S. Department of Education, Civil Rights Data Collection](https://www.ed.gov/laws-and-policy/civil-rights-laws/civil-rights-data-collection-crdc): school-level access to courses, programs, and staff.

## Submission description

> Two fictional students have the same drive but different amounts of time, money, and school access. Predict what each can do, rearrange a week, compare housing tradeoffs, and test housing, transit, and school changes under a limited budget. Every simulated number is labeled as an editable assumption, with primary sources and plain-English limits alongside the story.

Use a **real screenshot of the opening and student cards** for the thumbnail. Do not use generated artwork. Confirm that it still matches the final site before submitting.

## Deployment when ready

The site is designed for GitHub Pages or Vercel. **No deployment or domain change has been made.**

### GitHub Pages

1. Commit and push the finished files to the public GitHub repository.
2. In the repository, open **Settings → Pages**. Choose **Deploy from a branch**, `main`, and `/(root)`. This serves the static files without a build. [GitHub’s publishing-source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
3. In **Settings → Pages → Custom domain**, enter `location.davidrabinow.com` and save. GitHub creates a root `CNAME` file for a branch-based site. [GitHub’s custom-domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
4. At the DNS provider for `davidrabinow.com`, add a **CNAME** record named `location` pointing to `<your-github-username>.github.io` (without the repository name). If that DNS zone is on Cloudflare, use the `cf` CLI to inspect and change the record. Verify the exact record before applying it. Wait for GitHub’s DNS check, then enable HTTPS.

### Vercel alternative

Import the repository into Vercel as a static site. Use the repository root as the output directory and leave the build command empty. Add `location.davidrabinow.com` in the project’s Domains settings, then create the CNAME target **shown for that project** at the DNS provider. [Vercel’s custom-domain guide](https://vercel.com/docs/domains/set-up-custom-domain). If DNS is on Cloudflare, use `cf` for the DNS change.

## Credits

Concept and project direction: David Rabinow. Code and editorial draft developed collaboratively with AI assistance. Charts and decoration are CSS and text; no AI-generated visual or audio assets are used. Source organizations are credited above.
