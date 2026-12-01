# Surveillance Platform — API REST

API backend pour une plateforme de surveillance avec gestion des abonnements.

## Stack technique

- **ASP.NET Core 9.0** — Framework backend
- **PostgreSQL 15** — Base de données
- **Docker** — Conteneurisation
- **Entity Framework Core** — ORM
- **JWT + Refresh Token** — Authentification
- **Google OAuth** — Connexion sociale

## Fonctionnalités

- Register avec confirmation par email
- Login classique (JWT 15min + Refresh Token 7 jours)
- Connexion avec Google OAuth
- Gestion des abonnements (Basic / Pro / Enterprise)
- Gestion des paiements
- Rate Limiting (anti brute-force)
- Architecture SOLID + Repository Pattern + Unit of Work

## Prérequis

- [Docker Desktop](https://www.docker.com/products/docker-desktop)
- [.NET 9.0 SDK](https://dotnet.microsoft.com/download)
- Un compte Gmail avec App Password activé
- Un projet Google Cloud avec OAuth 2.0 configuré

## Installation

### 1. Clone le repo

git clone https://github.com/Hamza999work/PFA_SmartSurveillanceAI.git
cd PFA_SmartSurveillanceAI/Surveillance-Platform

### 2. Configure les credentials

cp appsettings.Example.json Surveillance-Platform/appsettings.json

Modifie `appsettings.json` avec tes propres credentials :

| Clé | Description |
|-----|-------------|
| `Jwt:Key` | Clé secrète JWT (minimum 32 caractères) |
| `GoogleAuth:ClientId` | Client ID depuis Google Cloud Console |
| `EmailSettings:SenderEmail` | Ton adresse Gmail |
| `EmailSettings:AppPassword` | App Password Gmail (16 caractères) |

### 3. Lance Docker

docker-compose up -d

### 4. Accède à l'API

- Swagger : http://localhost:5000/swagger
- API : http://localhost:5000/api

## Endpoints principaux

| Méthode | URL | Description |
|---------|-----|-------------|
| POST | `/api/auth/register` | Créer un compte |
| POST | `/api/auth/login` | Se connecter |
| POST | `/api/auth/google` | Connexion Google |
| POST | `/api/auth/refresh` | Renouveler le JWT |
| POST | `/api/auth/logout` | Se déconnecter |
| GET | `/api/plans` | Liste des abonnements |
| POST | `/api/subscriptions/start` | Démarrer un abonnement |
| POST | `/api/payments/confirm` | Confirmer un paiement |

## Sécurité

- JWT expire après **15 minutes**
- Refresh Token valide **7 jours**
- Rate Limiting : **5 tentatives / 15 min** sur `/login`
- Email de confirmation obligatoire à l'inscription

## Architecture
```
Configurations/   → Fluent API EF Core
Controllers/      → Endpoints HTTP
DTO/              → Data Transfer Objects
Helpers/          → Utilitaires
Mappers/          → Extensions ToDto()
Middlewares/      → Gestion centralisée des erreurs
Migrations/       → Migrations EF Core
Models/           → Entités + Enums
Repositories/     → Repository Pattern + Unit of Work
Services/         → Logique métier
```