# sgtrusty Challenge Microservices

A high-performance monorepo architecture featuring microservices built with **NestJS**, a **Next.js** web application, and **Kafka** for event-driven communication. The project is fully containerized and ready for Kubernetes orchestration using **Skaffold**.

## 🏗 Project Architecture

The system is organized as a pnpm workspace to manage shared logic and multiple services with minimal overhead.

- **`gateway`**: The entry point for all requests, handling routing and proxying.
- **`auth-service`**: Manages authentication and identity.
- **`user-service`**: Handles user profiles and core business logic.
- **`web-app`**: A modern Next.js 16+ frontend.
- **`common`**: A shared internal library for configurations and types.

---

## 🛠 Design Choices & Justification

### Internal `common` Package

Instead of publishing shared logic to a private NPM registry or using git submodules (which adds significant overhead for a challenge of this scope), I implemented a local `common` package within the `apps/` directory.

- **Why:** It allows for a single source of truth for DTOs, interfaces, and shared configurations while maintaining fast compilation and easy refactoring within the monorepo.

### Kubernetes-Native Persistence

The architecture includes a dedicated **MongoDB K8s image** defined within the `k8s/base` manifests. By managing the database as a containerized resource rather than an external managed service, the entire environment remains portable and reproducible. Using a K8s-native approach ensures that volume claims, service discovery, and database initialization are handled automatically by the cluster during `make dev`.

### Event-Driven Communication

The services utilize **Kafka** (as seen in the `kafkajs` dependencies) for asynchronous communication. This ensures high availability and decoupling between the Auth and User domains.

### Kubernetes-First Development

By using **Skaffold** and **Kustomize**, the development environment mirrors production. This eliminates "works on my machine" issues by running the entire stack in a local Minikube cluster with hot-reloading.

---

## Evaluation Tenets

### Design

- **Functionality** — Does the application meet the requirements outlined above?

Yes:

NestJS is used for microservices and main intake handler (gateway). Using SQLite (as MongoDB) with TypeORM on data persistency service to handle user information. OAuth protocol is used with `GET /auth/login/google` and `GET auth/validate/google` using Google as the authentication flow gateway. User profile management is in endpoints `GET /user/profile` and `PUT /user/profile`, however they are prefixed by `api/` for better classification. It does indeed use JWT with a Guard and Middleware to secure the endpoints adequately.

NextJS is used for the user view layer, consisting of essential 'Signin' and 'Profile' views, with a session that persists between visits (using internally server-managed JWT token and cookies). Also uses a `/health` or `/heartbeat` endpoint to check network connectivity and otherwise session liveness. Implemented small notification system for user feedback loop, and also validation in the form for profile modification, which in turn is validated at the moment of reaching the backend controller (DTO), and once more when ORM operations are performed.

- **Code Quality** — Is the code well-organized, readable, and maintainable?

Yes, initially more loose ESLint and tsconfig rules were used, but they were upgraded in the latest commits. This ensure proper code quality throughout the codebase, and even if microservices and a distributed architecture is used, a monorepo tracks the code with git control for easier assessment & maintainability for the limited scope of the task.

- **Security** — Does the application implement security best practices for handling user authentication and storing sensitive user data?

The K8S architecture considers that a long part of the security will be implemented by cloud architecture: firewalls, security rules/groups, throttling and limit networking capabilities. It should also handle resiliency to attacks. However, some strategies are implemented to improve security, such as DTOs in the backend, validation in the frontend, JWT cookies life time expiration, middleware to verify session lifetime, frontend heartbeats to verify session authenticity, and limitation of responsibility for Kafka inter-messaging.

There is some potential vulnerability for attackers if they are able to break into the K8S internal network, and some strategies are proposed to limit the dangers, i.e. distributed tracing.

- **Design** — Is not evaluated. The frontend does not have to look good, only be functional.

Made it look nice, I pride myself in good UI design, however, like other things in the challenge, there is room for improvement and could certainly be useful for a future run.

### Bonus

- [x] Setup eslint and/or prettier for code formatting
- [x] Use microservices with @nest/microservices with a broker transport (Redis, RabbitMQ, …)

Initially I started the challenge as a monolithic monorepo then chose to design it as a microservice architecture. It was very difficult for me as I didn't use k8s before, but had extensive experience with other virtualization and project configuration tools (Docker, AWS, pnpm, ...). I am glad I took that decision and learned multiple useful things.

---

## 🚀 Getting Started

### Prerequisites

- [pnpm](https://pnpm.io/) (v8+)
- [Minikube](https://minikube.sigs.k8s.io/)
- [Skaffold](https://skaffold.dev/)
- [kubectl](https://kubernetes.io/docs/tasks/tools/)

### Local Development

The project uses a `Makefile` to abstract complex commands.

1. **Start the environment:**

```bash
make minikube-start
make dev

```

_This will trigger Skaffold to build images, deploy Kafka/Mongo, and start the services with hot-reload._ 2. **View Logs:**

```bash
make logs           # All services
make logs-app app=gateway  # Specific service

```

3. **Clean up:**

```bash
make delete

```

---

## 📦 Workspace Commands

If you prefer to run services locally without Kubernetes for debugging:

| Command         | Description                                   |
| --------------- | --------------------------------------------- |
| `pnpm dev`      | Starts all services in parallel (local)       |
| `pnpm build`    | Builds all packages and apps                  |
| `pnpm auth:dev` | Starts only the Auth service                  |
| `pnpm clean`    | Removes all `dist`, `node_modules`, and cache |

---

## 📂 Repository Structure

```text
.
├── apps
│   ├── auth-service   # NestJS Identity service
│   ├── common         # Shared types & config (Internal)
│   ├── gateway        # API Gateway / Reverse Proxy
│   ├── user-service   # NestJS User management
│   └── web-app        # Next.js Frontend
├── k8s                # Kubernetes Manifests (Base/Overlays)
├── Makefile           # Dev automation
└── skaffold.yaml      # Orchestration config

```

## Future features

- [ ] Use random GUID instead of Google Auth ID for obfuscation, don't reveal to user to avoid service exploitation
- [ ] Do we really need a gateway if we have a NextJS server? I prefer the simplicity, but it's a valid question.
- [ ] Using separate `skaffold` MongoDB config as workaround to: https://github.com/GoogleContainerTools/skaffold/issues/5144
- [ ] `email_verified` ORM prop if there are more auth methods or email can be changed
- [ ] Distributed Tracing (Observability): see how a request travels from the Gateway through Service A to Service B. Injects a X-Correlation-ID or traceparent header. OpenTelemetry, Jaeger, or Zipkin.
- [ ] HTTPS
