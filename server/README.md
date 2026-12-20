# ThinkPad Backend

## Runtime and configuration

The server uses Node.js 22.18 or newer to load TypeScript and JavaScript together
without a build step. TypeScript compiler settings are in `tsconfig.json`;
existing JavaScript files remain JavaScript.

Environment variables are loaded from `.env` and validated at startup. Set:

| Variable | Requirement |
| --- | --- |
| `MONGO_URL` | MongoDB connection URL |
| `REDIS_URL` | Redis connection URL |
| `SECRET_KEY` | Non-empty JWT signing secret |
| `ACCESS_TOKEN_EXPIRES_IN` | Positive integer token lifetime in seconds |
| `FRONTEND_DOMAIN` | Frontend hostname used to construct links |
| `EMAIL_ID` | Email address used by the SMTP transporter |
| `EMAIL_PASSWORD` | SMTP password |

`NODE_ENV` defaults to `development` and must be `development`, `production`,
or `test`. `PORT` defaults to `3000` and must be a positive integer when set.
