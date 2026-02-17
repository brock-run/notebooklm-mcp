.PHONY: help build test test-watch test-coverage clean install

help:
	@echo "NotebookLM MCP - Available Commands"
	@echo ""
	@echo "Development:"
	@echo "  make install       Install dependencies"
	@echo "  make build         Build TypeScript to dist/"
	@echo "  make test          Run all tests"
	@echo "  make test-watch    Run tests in watch mode"
	@echo "  make test-coverage Run tests with coverage report"
	@echo ""
	@echo "Cleanup:"
	@echo "  make clean         Remove build artifacts"

install:
	npm install

build:
	npm run build

test:
	npm test

test-watch:
	npm run test:watch

test-coverage:
	npm test -- --coverage

clean:
	rm -rf dist/
	rm -rf node_modules/
	rm -rf coverage/
