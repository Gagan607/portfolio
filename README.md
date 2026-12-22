# Gagan Bikram Shah, QA portfolio

Static portfolio site with Firebase login, Playwright tests, and a GitHub Actions pipeline that deploys to GitHub Pages only if the tests pass.

## Run it on your computer
Install Node.js (nodejs.org, LTS version), then in this folder:

    npm ci
    npx playwright install chromium
    npm test            # runs the tests
    npm start           # site at http://localhost:4173

## Put it on GitHub (first time)
1. Create an account at github.com. Click New repository, name it `portfolio`, make it public, and do not add a README.
2. Install Git (git-scm.com). In this folder run:

       git init -b main
       git add .
       git commit -m "Initial portfolio site"
       git remote add origin https://github.com/Gagan607/portfolio.git
       git push -u origin main

3. In the repo: Settings > Pages > Source > choose **GitHub Actions**.
4. Open the Actions tab and watch the run. Green means the tests passed and the site deployed.
5. Your site is at https://gagan607.github.io/portfolio/
6. In Firebase: Authentication > Settings > Authorized domains > add `gagan607.github.io`.
   The Firebase keys in config.js are safe to commit; firestore.rules protects your data.

## Everyday workflow
    git checkout -b add-new-test
    # edit files, then
    npm test
    git add . && git commit -m "Describe the change" && git push -u origin add-new-test

Open a Pull Request on GitHub. The tests run automatically. Merge to `main` and the site deploys.

## Practice ideas
- Test login with the Firebase Emulator Suite.
- Test firestore.rules with @firebase/rules-unit-testing.
- Add accessibility checks (@axe-core/playwright) and a Lighthouse CI step.
- Add more browsers and phone sizes to playwright.config.js.
