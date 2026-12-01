# 🛡️ StaySafe — Plateforme SaaS de vidéosurveillance intelligente

![Angular](https://img.shields.io/badge/Angular-17-DD0031?logo=angular&logoColor=white)
![.NET](https://img.shields.io/badge/ASP.NET%20Core-9-512BD4?logo=dotnet&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2-6DB33F?logo=springboot&logoColor=white)
![YOLOv8](https://img.shields.io/badge/YOLOv8-Ultralytics-111F68)
![OpenCV](https://img.shields.io/badge/OpenCV-5C3EE8?logo=opencv&logoColor=white)
![RabbitMQ](https://img.shields.io/badge/RabbitMQ-3.13-FF6600?logo=rabbitmq&logoColor=white)
![Docker](https://img.shields.io/badge/Docker%20Compose-2496ED?logo=docker&logoColor=white)

> Plateforme SaaS par abonnement qui détecte en temps réel les incidents sur des flux vidéo (YOLOv8)
> et notifie les clients, construite en **architecture microservices orientée événements**.
>
> 🎓 Projet de Fin d'Année (PFA), 4e année Ingénierie Informatique & Gestion, **EHEIM Oujda** (mai 2026).
> Projet réalisé en équipe (voir [Ma contribution](#-ma-contribution--ziad-el-yazidi)).

---

## 1. Contexte & problématique

Les PME, commerces et particuliers disposent de caméras mais **personne ne regarde les écrans** : les incidents
(intrusion, présence anormale) sont découverts après coup. Les solutions de vidéosurveillance intelligente du
marché sont coûteuses et monolithiques.

**Objectif :** proposer une plateforme SaaS accessible, avec :

- une **analyse vidéo automatique** par vision par ordinateur, adaptée au niveau d'abonnement ;
- un **parcours client complet** : inscription, confirmation par e-mail, connexion (JWT ou Google), souscription ;
- un **back-office** d'administration (utilisateurs, abonnements, blocage) ;
- une architecture **découplée et extensible** : chaque service évolue et se déploie indépendamment.

## 2. Architecture technique

```mermaid
flowchart LR
    U[Client<br/>Angular :4200] --> GW
    A[Admin<br/>Angular :4300] --> GW
    GW[API Gateway<br/>Spring Cloud Gateway :8080]
    GW --> AUTH[Auth Service<br/>ASP.NET Core 9]
    GW --> EMP[Employee Auth Service<br/>ASP.NET Core]
    GW --> ADM[Admin Service<br/>Spring Boot 3.2]
    AUTH --> PG[(PostgreSQL 16)]
    ADM --> MS[(SQL Server 2022)]
    AUTH <-->|exchange securevision| MQ{{RabbitMQ}}
    ADM <--> MQ
    SUB[Subscription Service<br/>ASP.NET Core · Stripe · SignalR] -->|subscription_events| MQ
    MQ -->|subscription_events| AI[AI Analyzer<br/>Python · YOLOv8 · OpenCV]
    AI -->|incident_events| MQ
    MQ --> ALR[Alert Service<br/>Spring Boot]
    MQ --> NOT[Notification Service<br/>.NET]
    ALR --> PGA[(PostgreSQL alerts_db)]
```

**Principes de conception**

- **Database per service** : PostgreSQL pour l'authentification et les alertes, SQL Server pour l'administration.
- **Communication asynchrone** par RabbitMQ (exchange topic `securevision`, files `subscription_events` et
  `incident_events`) : un service indisponible ne bloque pas les autres, et les messages sont rejoués.
- **Point d'entrée unique** : l'API Gateway centralise le routage et le CORS.
- **Modèle IA adapté à l'offre** : `yolov8n` (rapide) pour l'offre standard, `yolov8s` (plus précis) pour
  l'offre Premium, choisi dynamiquement à la réception de l'événement d'abonnement.
- **Sécurité** : JWT + refresh token, connexion Google, limitation de débit sur `/login` et `/register`,
  confirmation d'e-mail, secrets injectés par variables d'environnement.

## 3. Stack utilisée

| Couche | Technologies |
|---|---|
| Frontend | Angular 17, TypeScript, SCSS, nginx, client SignalR |
| Backend .NET | ASP.NET Core 9, Entity Framework Core, Hangfire, JWT, Stripe.NET, SignalR |
| Backend Java | Spring Boot 3.2, Spring Cloud Gateway, Spring Data JPA, Spring AMQP |
| IA / Vision | Python, Ultralytics YOLOv8, OpenCV, pika |
| Messagerie | RabbitMQ 3.13 |
| Données | PostgreSQL 16, SQL Server 2022, MinIO |
| DevOps | Docker, Docker Compose, healthchecks |

## 4. Fonctionnalités clés

**Espace client**
- Inscription avec confirmation par e-mail, réinitialisation du mot de passe
- Connexion JWT ou Google, refresh token automatique (intercepteur HTTP)
- Souscription à un plan et annulation

**Back-office administrateur**
- Liste et détail des utilisateurs ; blocage, déblocage et suppression propagés par événements
- Gestion et annulation forcée des abonnements

**Moteur IA**
- Détection d'objets en temps réel sur le flux caméra (YOLOv8), modèle choisi selon l'abonnement
- Tampon vidéo circulaire : l'enregistrement conserve les secondes **avant** et **après** l'incident
- Publication de l'incident dans RabbitMQ, avec un délai de réarmement pour éviter les alertes en rafale

**Synchronisation inter-services (RabbitMQ)**

| Action admin | Routing key | Effet sur Auth Service |
|---|---|---|
| Bloquer / débloquer | `admin.user.status` | `IsActive = false / true` |
| Supprimer | `admin.user.deleted` | Suppression PostgreSQL |
| Annuler l'abonnement | `admin.subscription.cancel` | Annulation PostgreSQL |

## 5. Installation rapide

**Prérequis :** Docker Desktop, Git (et Python 3.10+ pour le moteur IA).

```bash
git clone https://github.com/Ziadelyazidi07/StaySafe.git
cd StaySafe
cp .env.example .env        # puis renseigner chaque valeur
docker compose up -d        # premier démarrage : 2 à 3 minutes
```

| Interface | URL |
|---|---|
| Client | http://localhost:4200 |
| Administration | http://localhost:4300 (compte `superadmin`, mot de passe `DEFAULT_ADMIN_PASSWORD`) |
| API Gateway | http://localhost:8080 |
| RabbitMQ | http://localhost:15672 |

**Moteur IA (optionnel)**, lancé en local à côté de la stack :

```bash
cd 6-ai-services/ai-analyzer
python -m venv .venv && .venv\Scripts\activate      # Linux/macOS : source .venv/bin/activate
pip install -r requirements.txt                    # les poids YOLOv8 sont téléchargés au premier lancement
python receiver.py
```

> Si `auth-service` affiche `could not connect after 15 retries`, RabbitMQ a démarré trop lentement :
> `docker restart auth-service`.

## 6. Structure du dépôt

```
StaySafe/
├── 1-frontend-user/          Angular : espace client
├── 2-frontend-admin/         Angular : back-office
├── 3-auth-service/           ASP.NET Core 9 : authentification, utilisateurs, abonnements
├── 4-admin-service/          Spring Boot : administration
├── 5-application-services/   ASP.NET Core : authentification des employés
├── 6-ai-services/
│   ├── ai-analyzer/          Python : détection YOLOv8 pilotée par les événements
│   ├── ai-video-service/     Python : capture et tampon vidéo circulaire (OpenCV)
│   ├── alert-service/        Spring Boot : persistance des incidents
│   ├── SubscriptionService/  ASP.NET Core : paiement Stripe, SignalR, MinIO
│   └── NotificationService/  .NET : consommateur de notifications
├── api-gateway/              Spring Cloud Gateway
├── sqlserver-init/           Initialisation SQL Server
├── docker-compose.yml        Orchestration
└── .env.example              Variables d'environnement à renseigner
```

## 7. Limites & suite

- Les services de `6-ai-services/` se lancent encore hors du `docker-compose.yml` principal : leur conteneurisation
  est la prochaine étape.
- Le paiement Stripe fonctionne en mode test.
- Pistes : flux RTSP multi-caméras, stockage des clips dans MinIO, tableau de bord temps réel des incidents.

## 👤 Ma contribution — Ziad EL YAZIDI

- **Architecture** : conception de l'architecture à 9 microservices, avec les services backend principaux sous
  ASP.NET Core, et de leur communication orientée événements via RabbitMQ.
- **Administration de la plateforme de souscription** : développement du module d'administration en
  Spring Boot (`4-admin-service`) : gestion des utilisateurs et des abonnements, propagation des actions par
  événements.
- **Frontend** : intégration des interfaces Angular avec les API, via l'API Gateway.
- **Pipeline IA temps réel** : détection d'incidents YOLOv8 / OpenCV (`6-ai-services`) et diffusion en temps réel
  des événements avec SignalR.

## 👥 Équipe

Projet de fin d'année réalisé en équipe à l'EHEIM Oujda. Ce dépôt est une copie publique, nettoyée de tout
secret, du dépôt de travail de l'équipe.

- **Ziad EL YAZIDI** — [GitHub](https://github.com/Ziadelyazidi07)
- **Hamza** — [GitHub](https://github.com/Hamza999work)
