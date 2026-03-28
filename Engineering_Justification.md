# Engineering Justification Report

## 📋 Project Analysis
Modern systems fail because individual services do not work well together. This project addresses the integration layer explicitly, connecting independent services into a single, cohesive, production-ready system.

## 🏗️ Technical Architecture
The architecture is designed with **Separation of Concerns** at its core:
1.  **Central Reverse Proxy (Nginx):** Acts as the **API Gateway Layer**. All external traffic is routed through Nginx, providing a single entry point and hiding internal system complexity.
2.  **Metadata Service:** Specialized in structured data management. Uses **PostgreSQL** for relational reliability and transactional consistency.
3.  **File Storage Service:** Specialized in binary data handling. It communicates with **MinIO (S3 Compatible)** to provide enterprise-grade object storage capabilities.
4.  **UI Layer:** A React Vite application that interacts only with the Reverse Proxy, demonstrating the integrated environment in action.

## 🛠️ Tool and Technology Choices
- **Nginx:** Chosen for its proven performance, light footprint, and production-wide adoption as a gateway.
- **Node.js (Express):** High-velocity development tool for microservices.
- **PostgreSQL:** Reliable metadata storage with structured schema enforcement.
- **MinIO:** Recommended for its S3 compatibility, easy containerization, and scalability for object storage.
- **Docker Compose:** Simplifies service orchestration and ensures local reproducibility of the entire environment.

## 🌉 Routing Decisions
- **Unified Pathing:** `/api/*` prefix ensures all backend calls are grouped and easily handled by Nginx.
- **Layer Isolation:** Direct access to PostgreSQL or MinIO internal ports is prohibited. All traffic must be authenticated/processed by Nginx, or explicitly defined as `/storage/*` for the storage console.
- **Resilience:** Services include retry logic for database and object storage connections to handle container boot delays in Docker Compose.

## ⚖️ Trade-offs and Resource Optimization
- **Monolith vs. Microservice:** Chose to split Metadata and File handling into separate services to demonstrate service-to-service integration, despite it increasing initial overhead. This matches the "Connect The Dots" philosophy.
- **Resource Constraints:** Used `alpine` Docker images to minimize memory and disk usage.
- **Cost Awareness:** Avoided complex cloud-native tools (like Kubernetes) in favor of Docker Compose for a more resource-efficient developer environment that remains scalable.

## ✅ Conclusion
This system isn't just a collection of services; it's an integrated system. By centralizing routing, isolating service communication, and providing a unified UI, the architecture achieves a cohesive production-ready state.
