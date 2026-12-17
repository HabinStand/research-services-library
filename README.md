# Research tools and services planner

A private web app where colleagues describe a research need and get suggested Research Services tools. It has three parts:

- **Password sign-in.** One shared password gets colleagues in.
- **Suggest and Refine.** Suggest gives instant keyword matches. Refine asks Claude to look again, using what the user adds.
- **Saved searches.** Searches are saved encrypted. Only someone with the separate admin password can read them, at `/admin`.

## Set it up (about 20 minutes, all in the browser)

### 1. Put the code on GitHub

1. On GitHub, create a new repository, e.g. `research-tools-library`. Set it to **Private** and don't add a README.
2. On the empty repo page, click **uploading an existing file**.
3. Unzip this project on your computer. Drag in everything **inside** the `research-tools-library` folder (including the `app` and `lib` folders), then click **Commit changes**.
   - Files starting with a dot (`.gitignore`, `.env.example`) can be hidden on Mac. Press Cmd+Shift+. in Finder to show them. `.gitignore` matters most.

### 2. Create the Vercel project

1. In Vercel, click **Add New → Project** and import the GitHub repo. Leave the build settings as they are.
2. Before deploying, open **Environment Variables** and add the variables in step 4. You can also add them afterwards and redeploy.

### 3. Connect storage (for saved searches and rate limits)

1. In the Vercel project, go to **Storage**, open the **Marketplace** and choose **Upstash for Redis**. Pick the **Free** plan and connect it to this project.
2. This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` automatically.

Without storage the app still works, but searches aren't saved and sign-in attempts aren't rate-limited.

### 4. Add environment variables

In Vercel, go to **Settings → Environment Variables** and add:

| Name | What to put |
| --- | --- |
| `APP_PASSWORD` | The password you'll share with colleagues |
| `ADMIN_PASSWORD` | A different, stronger password, just for you or other admins |
| `SESSION_SECRET` | A random string of 40+ characters (use a password generator) |
| `LOG_ENCRYPTION_KEY` | Another random string of 40+ characters. **Keep a copy**: if you lose it, saved searches can't be read |
| `ANTHROPIC_API_KEY` | An API key from console.anthropic.com (used by Refine) |
| `CLAUDE_MODEL` | Optional. Defaults to `claude-sonnet-5-5` |

Then go to **Deployments**, click **⋯** on the latest deployment and choose **Redeploy**.

### 5. Use it

- Share the site link and `APP_PASSWORD` with colleagues. They stay signed in for 30 days.
- Go to `/admin` and enter `ADMIN_PASSWORD` to see saved searches. Admin sign-in lasts 12 hours. You can delete all saved searches from that page.
- **To remove someone's access:** change `APP_PASSWORD` in Vercel and redeploy. Everyone is signed out, and only people you give the new password to can get back in.

## Updating the tools

All tool details live in `lib/tools.js`. Edit it on GitHub using the pencil icon, and Vercel redeploys automatically. The `t:` line of each tool holds hidden keywords that help the search match. Add the words people are likely to use.

## How searches are protected

- The whole app, including every API route, requires sign-in. Search engines are told not to index it.
- Searches are encrypted (AES-256-GCM) with `LOG_ENCRYPTION_KEY` before they're stored. Anyone who opens the Upstash database directly sees only scrambled text.
- Only the admin password unlocks the saved-search page. Nothing records which colleague made which search.
- Sign-in is limited to 10 attempts per 15 minutes per network address, and admin sign-in to 5. Refine is limited to 40 uses per hour.
- Refine sends the search text to Anthropic's API to get suggestions. Ordinary Suggest searches don't leave your app.
- The newest 5,000 searches are kept.
