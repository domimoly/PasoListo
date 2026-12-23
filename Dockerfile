FROM node:22-alpine AS pagina
WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci
COPY frontend ./
RUN npm run build

FROM maven:3.9-eclipse-temurin-17 AS servicios
WORKDIR /app
COPY backend ./
COPY --from=pagina /app/dist ./ms-gateway/src/main/resources/static
RUN mvn -q package -DskipTests

FROM eclipse-temurin:17-jre
ARG SERVICIO
WORKDIR /app
RUN useradd --system pasolisto
COPY --from=servicios /app/${SERVICIO}/target/${SERVICIO}.jar app.jar
USER pasolisto
ENTRYPOINT ["java", "-Xmx256m", "-jar", "app.jar"]
