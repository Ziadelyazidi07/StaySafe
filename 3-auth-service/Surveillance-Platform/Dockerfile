FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS base
WORKDIR /app
EXPOSE 8080

FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

# Copier le csproj (il est dans le même dossier)
COPY ["Surveillance-Platform.csproj", "./"]
RUN dotnet restore "./Surveillance-Platform.csproj"

# Copier tout le reste
COPY . .
RUN dotnet publish "./Surveillance-Platform.csproj" -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "Surveillance-Platform.dll"]