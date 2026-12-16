# Fonctionnalités exclues de la version simplifiée de Nod

Ce fichier décrit uniquement ce que cette version de test ne doit pas faire.
Il sert de consigne portable lorsqu’un autre modèle adapte le dépôt ou reprend
des changements de Nody : garder ces exclusions, même si le code correspondant
est toujours présent dans le dépôt.

## Exclusions fonctionnelles

| Fonctionnalité exclue | Limite attendue |
| --- | --- |
| Automatisation par navigateur | Pas de navigateur automatisé ni de conteneur navigateur. |
| Workspace isolé | Pas de conteneur de travail. Les tâches qui nécessitent un système de fichiers de travail ou un shell ne sont pas disponibles. La conversation ordinaire reste disponible. |
| Telegram | Ce backend n’active pas Telegram ; WhatsApp est le seul canal de messagerie activé ici. |
| Mode desktop | Le runtime de test ne fournit pas le mode desktop. |
| Heartbeat | Aucun cycle heartbeat/proactif n’est lancé. |
| Apprentissage automatique de la mémoire | Pas de worker qui réfléchit sur les conversations terminées pour apprendre ou modifier la mémoire. La gestion manuelle de la mémoire peut rester disponible. |
| Curation automatique des procédures | Les tâches terminées ne sont pas analysées en arrière-plan pour créer des procédures ou compétences réutilisables. |
| Workers de planification | Aucun worker de fond n’exécute les planifications. Cela ne signifie pas nécessairement que les pages ou opérations manuelles de planification sont absentes. |
| Routes API non retenues pour le chat | Le backend n’expose que les routes autorisées dans `nody/backend-rebuild/src/chat-routes.ts`. Toute autre route `/api/` doit rester indisponible (`404`) sauf décision explicite. |

## Consigne pour les adaptations futures

- Ne pas réactiver une exclusion en important une mise à jour amont.
- Si Nody déplace ou remplace un des réglages qui applique ces limites,
  retrouver son nouvel équivalent et maintenir le même comportement.
- Ne pas confondre l’arrêt d’un worker avec la suppression de toute la fonction
  côté interface : mémoire manuelle et planifications manuelles peuvent rester.
- Modifier cette liste uniquement si le périmètre voulu de la version
  simplifiée change.

## Où ces limites sont appliquées

- `nody/backend-rebuild/src/chat-runtime.ts` configure les providers et les
  workers actifs.
- `nody/src/providers/docker/index.ts` fournit le comportement sans workspace.
- `nody/backend-rebuild/src/chat-routes.ts` détermine les routes HTTP exposées.
- `nody/backend-rebuild/README.md` décrit le mode desktop et les limites visibles
  pour les tâches de fichiers et de shell.
