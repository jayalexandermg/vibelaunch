.PHONY: dev install test

install:
	pip install -r requirements.txt

dev:
	uvicorn app.main:app --reload --port 8000

test:
	python -m pytest tests/ -v
