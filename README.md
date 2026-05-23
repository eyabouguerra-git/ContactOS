# Smart Contact Manager 
**Projet JavaScript – Technologies FrontEnd**

## 📋 Description
Application web de gestion de contacts moderne permettant d'ajouter, modifier, supprimer et rechercher des contacts, avec persistance locale et import via AJAX.

---

## 🗂 Structure du projet
```
smart-contact-manager/
├── index.html   → Structure HTML / interface
├── style.css    → Styles et thème visuel
├── app.js       → Logique JavaScript complète
└── README.md    → Documentation technique
```

---

## ✅ Compétences mises en œuvre


| **Manipulation DOM** | `document.createElement`, `innerHTML`, `querySelector`, `classList` |
| **JavaScript dynamique** | CRUD complet, filtres, recherche en temps réel |
| **AJAX (Fetch API)** | Import de contacts depuis `randomuser.me` |
| **localStorage** | Persistance des contacts entre les sessions |
| **sessionStorage** | Sauvegarde de la date de dernière mise à jour |

---

## ⚙️ Fonctionnalités

**Ajouter** un contact (prénom, nom, email, téléphone, catégorie, note)
**Modifier** un contact existant
**Supprimer** un contact
**Recherche** en temps réel (filtre multi-champs)
**Favoris** — marquer/démarquer des contacts
**Vues** : Tous / Favoris / Récents
**Import AJAX** — importe 3 contacts aléatoires depuis une API publique
**Persistance** — données sauvegardées automatiquement dans localStorage



## API utilisée
- **randomuser.me** — API publique de génération d'utilisateurs aléatoires
- Endpoint : `https://randomuser.me/api/?results=3&nat=fr,gb,de`