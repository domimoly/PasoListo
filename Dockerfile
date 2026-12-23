FROM node:22-alpine AS pagina
WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci
COPY frontend ./
RUN npm run build

FROM maven:3.9-eclipse-temurin-17 AS servidor
WORKDIR /app
COPY backend/pom.xml ./
RUN mvn -q dependency:go-offline
COPY backend/src ./src
COPY --from=pagina /app/dist ./src/main/resources/static
RUN mvn -q package -DskipTests

FROM eclipse-temurin:17-jre
WORKDIR /app
RUN useradd --system pasolisto
COPY --from=servidor /app/target/pasolisto.jar app.jar
USER pasolisto
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
