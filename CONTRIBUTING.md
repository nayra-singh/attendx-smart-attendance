# Contributing to AttendX

## Development Setup

1. Clone the repository
2. Copy `.env.example` to `.env` and fill in values
3. Run `docker compose up -d` to start PostgreSQL
4. Run `npm install`
5. Run `npx prisma migrate dev` to set up the database
6. Run `npm run prisma:seed` to populate sample data
7. Run `npm run dev` to start the development server

## Code Style

- Use TypeScript strict mode
- Follow existing patterns in the codebase
- Use Zod for API input validation
- Write tests for critical backend logic

## Pull Requests

1. Create a feature branch from `main`
2. Make your changes
3. Run `npm run build` to verify no errors
4. Run tests if applicable
5. Submit a PR with a clear description

## Commit Messages

Use conventional commits:
- `feat:` new feature
- `fix:` bug fix
- `docs:` documentation
- `test:` testing
- `chore:` maintenance
- `refactor:` code restructuring
