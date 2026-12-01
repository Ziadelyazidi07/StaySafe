# StaySafe — Architecture Microservices

## Structure
```
StaySafe/
├── 1-frontend-user/        MS1 - Angular utilisateur  :4200
├── 2-frontend-admin/       MS2 - Angular admin        :4300  (à créer)
├── 3-auth-service/         MS3 - ASP.NET Core         :5000
├── 3-auth-service-additions/  Fichiers à ajouter dans ASP.NET
├── 4-admin-service/        MS4 - Spring Boot          :8081
├── api-gateway/            API Gateway Spring Cloud   :8080
└── docker-compose.yml      Orchestration complète
```

---

## ÉTAPE 1 — Modifier ASP.NET (3-auth-service)

### 1.1 Installer RabbitMQ.Client
```bash
cd 3-auth-service/Surveillance-Platform
dotnet add package RabbitMQ.Client
```

### 1.2 Copier les fichiers additions
Copier depuis `3-auth-service-additions/` vers `3-auth-service/Surveillance-Platform/` :
- `IEventPublisher.cs` → `Services/Interfaces/`
- `EventPublisher.cs`  → `Services/`

### 1.3 Modifier Program.cs
Voir `3-auth-service-additions/Program_changes.txt`

### 1.4 Modifier AuthService.cs
Ajouter `IEventPublisher` dans le constructeur et les appels.
Voir `3-auth-service-additions/AuthService_changes.cs`

### 1.5 Modifier SubscriptionService.cs
Voir `3-auth-service-additions/SubscriptionService_changes.cs`

### 1.6 Ajouter Role dans Admin.cs
```csharp
public string Role { get; set; } = "User";
```

### 1.7 Migration
```bash
dotnet ef migrations add AddRoleAndEvents
dotnet ef database update
```

### 1.8 Créer le premier admin en base
```sql
UPDATE "Admins"
SET "Role" = 'Admin'
WHERE "Email" = 'ton-email@gmail.com';
```

---

## ÉTAPE 2 — Créer Frontend Admin (2-frontend-admin)

```bash
ng new frontend-admin --routing --style=css
cd frontend-admin
```

Voir la prochaine étape pour le code complet.

---

## ÉTAPE 3 — Lancer tout avec Docker

```bash
# Depuis le dossier StaySafe/
docker-compose up --build

# Ou en arrière-plan
docker-compose up --build -d
```

### URLs d'accès
| Service           | URL                              |
|-------------------|----------------------------------|
| Frontend User     | http://localhost:4200            |
| Frontend Admin    | http://localhost:4300            |
| API Gateway       | http://localhost:8080            |
| Auth Service      | http://localhost:5000/swagger    |
| Admin Service     | http://localhost:8081/api/admin  |
| RabbitMQ UI       | http://localhost:15672           |
| PostgreSQL        | localhost:5432                   |
| SQL Server        | localhost:1433                   |

### Credentials par défaut
| Service     | Username      | Password       |
|-------------|---------------|----------------|
| Admin Panel | superadmin    | `DEFAULT_ADMIN_PASSWORD` (.env) |
| RabbitMQ    | guest         | guest          |
| SQL Server  | sa            | `MSSQL_SA_PASSWORD` (.env) |
| PostgreSQL  | postgres      | `POSTGRES_PASSWORD` (.env) |

---

## ÉTAPE 4 — Vérifier les services

```bash
# Voir les logs de tous les services
docker-compose logs -f

# Voir les logs d'un service spécifique
docker-compose logs -f admin-service
docker-compose logs -f auth-service

# Redémarrer un service
docker-compose restart admin-service

# Arrêter tout
docker-compose down

# Arrêter et supprimer les volumes
docker-compose down -v
```

---

## API Admin Service — Endpoints

### Auth
| Méthode | URL                        | Description        |
|---------|----------------------------|--------------------|
| POST    | /api/admin/auth/login      | Login admin        |
| GET     | /api/admin/auth/me         | Profil admin       |

### Dashboard
| Méthode | URL                        | Description        |
|---------|----------------------------|--------------------|
| GET     | /api/admin/dashboard/stats | Statistiques       |

### Users
| Méthode | URL                              | Description          |
|---------|----------------------------------|----------------------|
| GET     | /api/admin/users                 | Liste utilisateurs   |
| GET     | /api/admin/users/{id}            | Détail utilisateur   |
| PUT     | /api/admin/users/{id}/toggle-active | Bloquer/Activer  |
| PUT     | /api/admin/users/{id}/role       | Changer le rôle      |
| DELETE  | /api/admin/users/{id}            | Supprimer            |

### Subscriptions
| Méthode | URL                                  | Description           |
|---------|--------------------------------------|-----------------------|
| GET     | /api/admin/subscriptions             | Toutes les subs       |
| GET     | /api/admin/subscriptions?status=Active | Filtrer par status  |
| GET     | /api/admin/subscriptions/user/{id}   | Subs d'un user        |
| PUT     | /api/admin/subscriptions/{id}/cancel | Annuler une sub       |

### Payments
| Méthode | URL                          | Description          |
|---------|------------------------------|----------------------|
| GET     | /api/admin/payments          | Tous les paiements   |
| GET     | /api/admin/payments/{id}     | Détail paiement      |
| GET     | /api/admin/payments/user/{id}| Paiements d'un user  |

### Audit
| Méthode | URL                          | Description          |
|---------|------------------------------|----------------------|
| GET     | /api/admin/audit             | Logs d'audit         |
| GET     | /api/admin/audit/user/{id}   | Logs par utilisateur |
