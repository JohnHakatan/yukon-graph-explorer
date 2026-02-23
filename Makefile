.PHONY: help build-backend build-frontend build deploy dry-run clean dev

# Variables
VERSION_HASH := $(shell git rev-parse --short HEAD 2>/dev/null || echo "dev")
VERSION := 1.0-$(VERSION_HASH)
REGISTRY := artifactory.eng.sentinelone.tech/docker-sandbox/cls
BACKEND_IMAGE := $(REGISTRY)/yukon-graph-explorer-be:$(VERSION)
FRONTEND_IMAGE := $(REGISTRY)/yukon-graph-explorer-fe:$(VERSION)
PLATFORM := linux/amd64
NAMESPACE := yukon-graph-explorer
RELEASE := graph-explorer
CHART := ./helm/yukon-graph-explorer

help:
	@echo "Available targets:"
	@echo "  dev              - Start local development (backend + frontend)"
	@echo "  build            - Build both Docker images"
	@echo "  build-backend    - Build backend Docker image"
	@echo "  build-frontend   - Build frontend Docker image"
	@echo "  deploy           - Deploy/upgrade via Helm"
	@echo "  dry-run          - Render Helm templates without installing"
	@echo "  clean            - Remove local Docker images"
	@echo ""
	@echo "Current version: $(VERSION)"

dev:
	@echo "Starting local development..."
	@echo "Backend: http://localhost:3001"
	@echo "Frontend: http://localhost:5173"
	@cd backend && npm run dev &
	@cd frontend && npm run dev

build: build-backend build-frontend

build-backend:
	@echo "Building backend image: $(BACKEND_IMAGE)"
	@if [ -z "$$NPM_TOKEN" ]; then \
		echo "Error: NPM_TOKEN environment variable is not set"; \
		exit 1; \
	fi
	cd backend && NPM_TOKEN=$$NPM_TOKEN docker build -f Dockerfile --secret id=npm-token,env=NPM_TOKEN --platform $(PLATFORM) -t $(BACKEND_IMAGE) .
	@echo "Pushing backend image: $(BACKEND_IMAGE)"
	docker push $(BACKEND_IMAGE)
	@echo "Backend image built and pushed successfully"

build-frontend:
	@echo "Building frontend image: $(FRONTEND_IMAGE)"
	@if [ -z "$$NPM_TOKEN" ]; then \
		echo "Error: NPM_TOKEN environment variable is not set"; \
		exit 1; \
	fi
	cd frontend && NPM_TOKEN=$$NPM_TOKEN docker build -f Dockerfile --secret id=npm-token,env=NPM_TOKEN --platform $(PLATFORM) -t $(FRONTEND_IMAGE) .
	@echo "Pushing frontend image: $(FRONTEND_IMAGE)"
	docker push $(FRONTEND_IMAGE)
	@echo "Frontend image built and pushed successfully"

deploy:
	@echo "Deploying $(RELEASE) to namespace $(NAMESPACE) with image.tag=$(VERSION)"
	helm upgrade --install $(RELEASE) $(CHART) \
		--namespace $(NAMESPACE) --create-namespace \
		--set image.tag=$(VERSION)
	@echo ""
	@echo "Deployment complete. Check status with: make status"

dry-run:
	@echo "Rendering Helm templates with image.tag=$(VERSION)"
	helm template $(RELEASE) $(CHART) \
		--namespace $(NAMESPACE) \
		--set image.tag=$(VERSION)

all: build deploy

clean:
	@echo "Removing local Docker images"
	-docker rmi $(BACKEND_IMAGE) 2>/dev/null || true
	-docker rmi $(FRONTEND_IMAGE) 2>/dev/null || true
	@echo "Cleanup complete"

# Development helpers
logs-backend:
	kubectl logs -n $(NAMESPACE) -l component=backend -f

logs-frontend:
	kubectl logs -n $(NAMESPACE) -l component=frontend -f

status:
	@echo "=== Pods ==="
	kubectl get pods -n $(NAMESPACE) -l app=yukon-graph-explorer
	@echo ""
	@echo "=== Services ==="
	kubectl get svc -n $(NAMESPACE) -l app=yukon-graph-explorer
	@echo ""
	@echo "=== Ingress ==="
	kubectl get ingress -n $(NAMESPACE)

restart-backend:
	kubectl rollout restart deployment/graph-explorer-backend -n $(NAMESPACE)

restart-frontend:
	kubectl rollout restart deployment/graph-explorer-frontend -n $(NAMESPACE)

restart: restart-backend restart-frontend
