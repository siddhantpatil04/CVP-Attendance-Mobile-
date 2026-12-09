# Deploy CVP Attendance (web) - GitHub + Netlify

## 1. Upload to GitHub (PRIVATE repository)
1. github.com -> New repository -> name: cvp-attendance -> **Private** -> Create.
2. In PowerShell, inside this folder:
   git init
   git add .
   git commit -m "CVP Attendance - Netlify ready"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/cvp-attendance.git
   git push -u origin main
   (.gitignore keeps out .env, keystores, google-services.json, node_modules, dist, android.)

## 2. Connect Netlify
1. app.netlify.com -> Add new site -> Import an existing project -> GitHub -> cvp-attendance.
2. Build settings are read from netlify.toml (nothing to type):
   Base directory: app | Build command: tar -xzf src.tar.gz && npx expo export -p web | Publish directory: app/dist
3. Site configuration -> Environment variables -> add:
   EXPO_PUBLIC_SUPABASE_URL       = https://<your-project>.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY  = <anon / publishable key>
   EXPO_PUBLIC_GOOGLE_MAPS_WEB_KEY = <web maps key, referrer-restricted>
   NEVER add the service_role key.
4. Deploys -> Trigger deploy -> Clear cache and deploy site.

## 3. After deploy
- Supabase -> Authentication -> URL Configuration: add the Netlify URL to Site URL / Redirect URLs.
- Google Maps web key: add the Netlify URL to the allowed HTTP referrers.
- Every `git push` to main = new web deploy automatically.
- Mobile app updates are separate: eas update --branch test, then --branch preview.

## Note: packed files (GitHub web upload limit = 100 files)
- app/src.tar.gz      = the app source (app/src). Netlify unpacks it during the build.
- supabase/sql_files.tar.gz = all SQL files. To read / run one: right-click -> Extract (7-Zip / Windows), or `tar -xzf sql_files.tar.gz`.
- To edit the app in VS Code: inside app run `tar -xzf src.tar.gz`, edit, then pack again before uploading:
  `tar -czf src.tar.gz src`  (app/src/ itself is git-ignored).
