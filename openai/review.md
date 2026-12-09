# ChatGPT/Codex review details

What the OpenAI review needs. Test cases and the demo video go in the ZIP (from `review.json`); reviewer credentials and sign-in steps go in the dashboard's **Review information** form. Credentials go only in the dashboard, never here. The test account must have sessions at the track named below (replace it if the account's sessions are elsewhere) and one session shared with it by another driver on the same layout. Run every case with the test account before submitting.

## Test account

- A dedicated account created for review, holding sample sessions only. Never a real driver's account: reviewers get its password and can read everything it owns or has been shared.
- Login URL: https://app.vetkuro.com (the connector opens the Vetkuro sign-in page itself)
- Sign-in: email and password, then **Approve** on the consent screen ("read access"). No MFA, no email or SMS codes, no magic links.
- Data: three sessions at Silesia Ring (Big loop): two with GPS only, one with an OBD-II adapter (throttle, rpm, coolant temperature); one session shared with the account by another driver on the same layout.

## Sign-in steps (dashboard)

1. In ChatGPT, connect the Vetkuro Race Engineer plugin (or select **Connect** when ChatGPT asks to use Vetkuro). ChatGPT opens a Vetkuro page in the browser.
2. On the Vetkuro sign-in page (app.vetkuro.com), sign in with the test account's email and password. There is no two-factor step, no email or SMS code and no magic link.
3. On the consent screen, check that it names ChatGPT and asks for read access to the Vetkuro account, then select **Approve**.
4. The browser returns to ChatGPT and the connection is active. Try: "List my recent track sessions."

Access is read-only. If the connection stops working, disconnect and connect again. Changing the account's password disconnects every AI app. The account has no other sign-in method; use email and password only.

## Test cases

The five positive and three negative cases live in [`review.json`](review.json): `scripts/build-chatgpt.mjs` puts them in the package's `extensions.com.openai.review`, and the dashboard reads them from the ZIP (they can't be typed there). OpenAI requires exactly five and three; `scripts/check.mjs` enforces it and checks the tool names. Each negative case's description says why the plugin must not act and what it should answer instead. Run every case in ChatGPT with the test account before submitting.

## Demo video

A screen recording (unlisted YouTube or Loom) of the five positive cases with the test account: connecting Vetkuro in ChatGPT, signing in, approving, then each prompt and answer. Put the link in `review.json` as `"demo_recording_url"`, raise the version and upload the new ZIP: the dashboard takes it from the package.
