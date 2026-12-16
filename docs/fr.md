# Cowboy (electric bikes)

Batterie, autonomie, position et trajets de votre vélo électrique Cowboy, lus depuis le cloud Cowboy (le même service que l'application Cowboy).

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Cowboy (electric bikes)** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration** et renseignez :

- l'**e-mail** et le **mot de passe** de votre compte Cowboy. Un compte par vélo : pour suivre un autre vélo, utilisez le compte de ce vélo ;
- l'**intervalle de rafraîchissement** : fréquence de lecture du cloud Cowboy (60 s minimum, 300 s par défaut) ;
- le **seuil de batterie faible** : niveau (%) sous lequel le déclencheur « Batterie faible » se déclenche (20 par défaut).

Enregistrez : l'intégration se connecte et affiche son état. Le mot de passe sert uniquement à se connecter à Cowboy et n'est jamais écrit dans les logs.

Le bouton **Tester la connexion** se connecte avec le compte enregistré et indique si le vélo a été trouvé.

## Appareils

Allez dans l'onglet **Découverte** : le vélo apparaît comme un appareil, avec :

- la batterie (%), l'autonomie restante estimée (km) et la santé de la batterie (%) ;
- la distance totale (km) et le temps de roulage total (s) ;
- le dernier trajet (titre, distance, durée).

La position et la dernière communication du vélo sont affichées dans le widget du tableau de bord.

## Scènes et tableaux de bord

- **Déclencheurs** : _Batterie faible_ (le niveau est passé sous le seuil, une seule fois jusqu'à ce qu'il remonte) et _Trajet terminé_ (un nouveau trajet est enregistré : distance, durée et titre sont disponibles en variables).
- **Action** : _Actualiser les données du vélo_ lit le cloud immédiatement et renvoie la batterie, l'autonomie et la distance du jour.
- **Widget** _Vélo Cowboy_ : batterie et autonomie en direct, dernier trajet, distance du jour, position et bouton d'actualisation.

## Remarques

L'API Cowboy n'est pas officielle : elle peut changer sans préavis. Le service fonctionne dans le monde entier.

## Aide

Une question ou un problème ? Posez-la sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-cowboy-electric-bikes/issues).
