.PHONY: install dev db-start db-stop db-migrate db-reset test lint format format-check typecheck build check

install:
	npm install

dev:
	npm run dev

db-start:
	npx supabase start

db-stop:
	npx supabase stop

db-migrate:
	npx supabase migration up

db-reset:
	npx supabase db reset

test:
	npm run test

lint:
	npm run lint

format:
	npm run format

format-check:
	npm run format:check

typecheck:
	npm run type-check

build:
	npm run build

check: lint format-check typecheck test
