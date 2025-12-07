# Commit Copier

A simple tool to view and copy your GitLab commits from the last 5 days.

## Features

- 📋 **Copy commits by day** - One click to copy all commit messages for any day
- 🔒 **Your commits only** - Filters to show only your commits across all projects
- 🌓 **Dark/Light theme** - Toggle between themes, respects system preference
- 💾 **Saves your config** - Token stored locally in your browser

## Usage

1. Get a GitLab Personal Access Token with `read_api` scope
2. Enter your GitLab URL and token
3. Click "Fetch All Commits"
4. Click "Copy" next to any day to copy commit messages

## Copy Format

When you copy a day's commits, you get:

```
commit message 1
commit message 2
commit message 3
```

## Development

```bash
npm install
npm run dev
```

## Deploy to Vercel

```bash
npm run build
npx vercel --prod
```

## Tech Stack

- React + Vite
- Tailwind CSS
- GitLab API

## License

MIT
