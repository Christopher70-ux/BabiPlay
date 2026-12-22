# BabiPlay

Boutique de jeux PS3, PS4 et PC. Les clients commandent sans payer en ligne, et la boutique gère tout depuis un backoffice.

- `frontend/` : site public et backoffice, en React (Vite)
- `backend/` : API REST en Spring Boot (Java 21)
- MySQL 8 pour les données

## Lancer le projet avec Docker

1. Installez [Docker Desktop](https://www.docker.com/products/docker-desktop/).
2. Copiez `.env.example` vers `.env` et remplissez les trois mots de passe.
3. Lancez `docker compose up --build`.

Le site est sur http://localhost:8000 et le backoffice sur http://localhost:8000/admin.

## Développer sans Docker

Il faut Java 21, Maven, Node 22 et MySQL 8. Créez d'abord la base :

```sql
CREATE DATABASE babiplay;
CREATE USER 'babiplay'@'localhost' IDENTIFIED BY 'babiplay';
GRANT ALL ON babiplay.* TO 'babiplay'@'localhost';
```

Puis, dans deux terminaux :

```bash
cd backend && ADMIN_PASSWORD=votre-mot-de-passe mvn spring-boot:run
cd frontend && npm install && npm run dev
```

Le site est alors sur http://localhost:5173. Sans `ADMIN_PASSWORD`, un mot de passe provisoire s'affiche dans les journaux de l'API.

Tests : `mvn test` dans `backend/` (aucune base à installer) et `npm test` dans `frontend/`.

## Avant d'ouvrir la boutique

Tout se fait dans le backoffice :

- **Réglages** : WhatsApp, e-mail, pays, devise. Le FCFA est une valeur de départ.
- **Jeux** : remplacez les exemples par vos jeux, prix, stocks et photos. L'état (neuf, occasion, numérique) est facultatif.
- **Services** : les quatre services présents sont des exemples.
- Décochez ensuite le bandeau « Version de démonstration » dans les réglages.

En ligne, servez le site en HTTPS et passez `COOKIE_SECURE` à `true`.

## Comment marche une commande

1. Le client envoie son panier avec son nom, son téléphone et sa ville. Les prix sont relus en base.
2. La commande arrive comme « Nouvelle ». Le stock ne bouge pas encore.
3. « Confirmer » retire les jeux du stock. Annuler ensuite les y remet.
4. « Marquer remise » termine la commande.

## API

| Méthode | Adresse | Accès |
| --- | --- | --- |
| GET | `/api/games`, `/api/games?platform=PS4`, `/api/games/{slug}` | public |
| GET | `/api/services`, `/api/settings`, `/api/images/{nom}` | public |
| POST | `/api/orders` | public |
| GET, POST | `/api/auth/me`, `/api/auth/login`, `/api/auth/logout` | public |
| GET, POST, PUT, DELETE | `/api/admin/games`, `/api/admin/services` | admin |
| GET, PUT | `/api/admin/orders`, `/api/admin/orders/{id}/status` | admin |
| PUT, POST | `/api/admin/settings`, `/api/admin/images` | admin |

Les tables sont créées par Flyway (`backend/src/main/resources/db/migration`). Pour les modifier, ajoutez un fichier `V2__….sql` sans toucher au premier.
