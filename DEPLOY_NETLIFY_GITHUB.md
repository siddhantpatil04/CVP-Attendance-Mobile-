# Upload to GitHub + Netlify
1. Unzip this file. Open your GitHub repository -> Add file -> Upload files.
2. Drag EVERYTHING INSIDE the unzipped folder (app, desktop, supabase, netlify.toml ...) - not the folder itself. Commit.
   (.gitignore is skipped by the GitHub upload page - that is fine.)
3. Netlify builds automatically (Deploys -> "Published"). Keys stay in Netlify -> Environment variables:
   EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY (never the service_role key).
4. Edit the app in VS Code: inside app run  tar -xzf src.tar.gz  ; before the next upload run this script again.
5. New SQL files: take a backup and run ONLY the new file in Supabase (never the whole setup file).
