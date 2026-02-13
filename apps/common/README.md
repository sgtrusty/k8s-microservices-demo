# @sgtrusty/common

The core library for the sgtrusty Microservices ecosystem. This package centralizes shared logic, database schemas, and communication protocols to ensure consistency across all services.

## 📦 Purpose

In a microservices architecture, maintaining a single source of truth for shared code prevents "drift" and reduces overhead. This package handles:

- **Entities:** Shared TypeORM/MongoDB schemas.
- **Constants:** Kafka topic strings and event patterns.
- **Factories:** Standardized configurations for Kafka and database connections.
- **Interfaces:** Global TypeScript types and DTOs.

---

## 🛠 Usage in Development (Local Workspace)

Currently, this package is consumed directly via **Source Mapping**. This allows for instant autocomplete and type-checking without needing to run a build step every time a shared file is modified.

**Setup in `package.json`:**

```json
{
	"name": "@sgtrusty/common",
	"exports": {
		".": "./src/index.ts",
		"./*": "./src/*.ts"
	}
}
```

---

## 🚀 Transitioning to NPM Distribution

If this package were to be published to a private or public NPM registry, the `package.json` must be updated to point to **compiled assets**. This protects the source code and ensures compatibility across different build environments.

### Required Changes for Publishing

You would uncomment/add the following configuration to ensure that consuming applications use the optimized, transpiled code:

```json
{
	"name": "@sgtrusty/common",
	"main": "./dist/index.js",
	"types": "./dist/index.d.ts",
	"exports": {
		".": {
			"types": "./dist/index.d.ts",
			"import": "./dist/index.js",
			"default": "./dist/index.js"
		}
	},
	"scripts": {
		"build": "tsc",
		"prepublishOnly": "pnpm build"
	}
}
```

### Why this change is necessary for NPM:

1. **Consumer Compatibility:** Not all consuming apps use the same TypeScript version or configuration. Providing compiled JavaScript ensures the package "just works."
2. **Performance:** Consumers don't have to re-compile your library code; they only load the lightweight declaration files (`.d.ts`) for IDE support.
3. **Versioning:** Published packages are immutable. Pointing to `dist` ensures that the versioned code you shipped is exactly what the consumer runs.

---

## 📂 Internal Structure

- `src/config`: Config factories (Kafka, CommonConfigService).
- `src/constants`: Shared event names and magic strings.
- `src/entities`: Database models.
