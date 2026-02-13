# Variables
SKAFFOLD=skaffold
NAMESPACE=default

# Colors for output
BLUE=\033[0;34m
RED=\033[0;31m
YELLOW=\033[0;33m
NC=\033[0m

# Image labels
IMAGE_AUTH=sgtrusty/auth-service
IMAGE_USER=sgtrusty/user-service
IMAGE_GATEWAY=sgtrusty/gateway
IMAGE_WEB=sgtrusty/web-app

.PHONY: dev deploy delete stop status help minikube-check minikube-start kafka-topics refresh-gateway logs logs-app clean-web

help: ## Show this help message
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2}'

minikube-check: ## CHeck is minikbue running
	@minikube status > /dev/null 2>&1 || ( \
		echo -e  "$(RED)ERROR: Minikube is not running.$(NC)"; \
		echo -e "$(YELLOW)Please run 'minikube start' and try again.$(NC)"; \
		exit 1; \
	)

minikube-start: ## Start minikube
	@minikube start

dev: minikube-check ## Run in development mode with hot reload
	$(SKAFFOLD) dev

deploy: minikube-check ## Build and deploy to the cluster (Production/Staging)
	@echo -e "$(BLUE)Deploying application...$(NC)"
	$(SKAFFOLD) run

delete: ## Delete all resources managed by Skaffold
	@echo -e "$(YELLOW)Stopping dev session and cleaning up manifests...$(NC)"
	$(SKAFFOLD) delete
	@echo -e "$(BLUE)Note: Persistent Volumes (like MongoDB) may still exist if annotated.$(NC)"

status: ## Check the status of pods and services
	@echo -e "$(BLUE)Current Status:$(NC)"
	kubectl get pods,svc -n $(NAMESPACE)

clean-web: ## Rebuild auth-service without cache
	@echo -e "$(BLUE)Cleaning and rebuilding Web App cache...$(NC)"
	$(SKAFFOLD) build -b $(IMAGE_WEB) --cache-artifacts=false

logs: ## View logs from ALL apps (streams everything)
	@echo -e "$(BLUE)Streaming logs from all containers...$(NC)"
	kubectl logs -f -l 'app in (gateway, auth-service, user-service, web-app)' --all-containers --prefix

logs-app: ## View logs for a specific app (e.g., make logs-app app=gateway)
	@if [ -z "$(app)" ]; then \
		echo -e "$(RED)ERROR: Please specify an app, e.g., make logs-app app=gateway$(NC)"; \
		exit 1; \
	fi
	@echo -e "$(BLUE)Streaming logs for $(app)...$(NC)"
	kubectl logs -f -l app=$(app) --all-containers --prefix --tail=-1

kafka-topics: ## Gets kafka topics, good for debugging
	@kubectl exec -it deployment/kafka -- /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --list

stop-app: ## Scale an app to zero (e.g., make stop-app app=auth-service)
	@if [ -z "$(app)" ]; then \
		echo -e "$(RED)ERROR: Please specify an app, e.g., make stop-app app=auth-service$(NC)"; \
		exit 1; \
	fi
	@echo -e "$(YELLOW)Taking down $(app)...$(NC)"
	kubectl scale deployment $(app) --replicas=0
	@$(MAKE) status

start-app: ## Scale an app back to one (e.g., make start-app app=auth-service)
	@if [ -z "$(app)" ]; then \
		echo -e "$(RED)ERROR: Please specify an app, e.g., make start-app app=auth-service$(NC)"; \
		exit 1; \
	fi
	@echo -e "$(BLUE)Bringing $(app) back online...$(NC)"
	kubectl scale deployment $(app) --replicas=1
	@$(MAKE) status
