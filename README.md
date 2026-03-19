# ClawHub Trends

ClawHub skill registry analytics — tracks download counts, star ratings, and trends over time.

## Development (MacBook)

```bash
npm install
npm run dev
# Open http://localhost:5173
```

## Mac mini Deployment

```bash
git clone https://github.com/YOUR_USERNAME/clawhub-trends
cd clawhub-trends
npm install
npm run build
NODE_ENV=production tsx server.ts
# Access from MacBook: http://mac-mini.local:3001
```

### Keep running with pm2

```bash
npm install -g pm2
pm2 start "NODE_ENV=production tsx server.ts" --name clawhub-trends
pm2 save
pm2 startup  # follow the printed command to auto-start on boot
```

### Daily data collection (crontab)

```bash
crontab -e
# Add:
0 9 * * * cd /path/to/clawhub-trends && tsx collector.ts >> /tmp/clawhub-collector.log 2>&1
```

## Requirements

- Node.js 18+ (for built-in `fetch`)
- npm 9+
