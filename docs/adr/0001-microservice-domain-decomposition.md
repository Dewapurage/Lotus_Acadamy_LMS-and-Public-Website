# 0001. Domain-Driven Microservices Decomposition

We decomposed the 20 LMS backend functional modules into 5 autonomous Spring Boot domain services unified by a Spring Cloud API Gateway (Port 8080), rather than running 20 individual JVM microservices. This cluster model (`gateway-service`, `identity-user-service`, `curriculum-class-service`, `academic-operations-service`, `communication-cms-service`) preserves strict bounded contexts, independent deployment seams, and distinct persistence boundaries while preventing JVM memory thrashing on development and academic host environments.
