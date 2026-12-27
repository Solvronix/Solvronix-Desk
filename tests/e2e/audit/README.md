# Browser audit

Playwright checks that use the Desk like a person: every main screen for several users and
devices, the theme's own features, live publishing between two users, and who may call which API.

They publish themes and create records, so they only run on a `.test` site.

```bash
npm i playwright-core                      # anywhere; then point PLAYWRIGHT_CORE at it
cd <bench>/sites && ../env/bin/python ../apps/solvronix_desk/tests/e2e/audit/seed.py /tmp/sids.json
export AUDIT_SIDS=/tmp/sids.json AUDIT_OUT=/tmp/desk-audit PLAYWRIGHT_CORE=/path/node_modules/playwright-core
export HOST=compat3.test BASE=http://compat3.test:8010
node api.mjs                               # permissions of every API method
node crawl.mjs admin                       # also: sales blocked arabic phone arphone tablet dark classic classicphone
node feat.mjs shell                        # also: home form login
node fit.mjs chromium desk,phone,login     # nothing cut off at the window's edge
node live.mjs                              # run alone: it publishes themes
```

Delete the sid file afterwards. Screenshots land in `AUDIT_OUT`; look at them, the scripts do not see an ugly page.
