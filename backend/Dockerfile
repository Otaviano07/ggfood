# --- Estágio de Build ---
# Usa uma imagem do Maven com Java 17 para compilar o projeto
FROM maven:3.8-openjdk-17 AS build

# Define o diretório de trabalho
WORKDIR /app

# Copia o pom.xml e baixa as dependências. Isso aproveita o cache do Docker.
COPY pom.xml .
RUN mvn dependency:go-offline

# Copia o resto do código-fonte
COPY src ./src

# Compila o projeto e gera o JAR, pulando os testes
RUN mvn package -DskipTests

# --- Estágio de Execução ---
# Usa uma imagem JRE (Java Runtime Environment) leve para rodar a aplicação
FROM eclipse-temurin:17-jre-alpine

# Define o diretório de trabalho
WORKDIR /app

# Copia o JAR gerado no estágio de build para o contêiner final
COPY --from=build /app/target/*.jar app.jar

# Expõe a porta que o Spring Boot usa
EXPOSE 8080

# Comando para iniciar a aplicação
ENTRYPOINT ["java", "-jar", "app.jar"]
