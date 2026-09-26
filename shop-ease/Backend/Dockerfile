# Use an official OpenJDK runtime as the base image
FROM openjdk:17-jdk-alpine

# Set the working directory inside the container
WORKDIR /app

# Copy the JAR file from your host machine to the container
COPY target/marketto-0.0.1-SNAPSHOT.jar marketto.jar

# Copy the application.properties file to the container
COPY src/main/resources/application.properties /app/config/application.properties

# Expose the port your application runs on
EXPOSE 9000

# Command to run the application
ENTRYPOINT ["java", "-jar", "marketto.jar", "--spring.config.location=file:/app/config/application.properties"]