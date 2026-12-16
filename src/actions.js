// -----------------------------------------------------------------------------
// Manifest `actions`: buttons of the Configuration screen. `test_connection`
// signs in to the Cowboy cloud and reads the bike, without publishing states
// or firing scene triggers.
// -----------------------------------------------------------------------------

import { tr } from './i18n.js';

export const ACTIONS = {
  async test_connection(gladys, { service }) {
    if (!service.configured) {
      return tr(
        'Enter your Cowboy email and password first.',
        "Renseignez d'abord l'e-mail et le mot de passe Cowboy.",
        'Zuerst Cowboy-E-Mail und Passwort eintragen.',
        'Introduzca primero el correo y la contraseña de Cowboy.',
      );
    }
    try {
      const { bike } = await service.refresh(gladys, { publish: false });
      const level = bike.battery === null ? '?' : `${bike.battery} %`;
      return tr(
        `Connected. Bike found, battery ${level}.`,
        `Connecté. Vélo trouvé, batterie ${level}.`,
        `Verbunden. Fahrrad gefunden, Akku ${level}.`,
        `Conectado. Bicicleta encontrada, batería ${level}.`,
      );
    } catch {
      // The error text can carry request details: report a generic message.
      return tr(
        'Cannot sign in to Cowboy: check the email, the password and the connection.',
        'Connexion à Cowboy impossible : vérifiez e-mail, mot de passe et connexion.',
        'Anmeldung bei Cowboy nicht möglich: E-Mail, Passwort und Verbindung prüfen.',
        'No se puede iniciar sesión en Cowboy: revise correo, contraseña y conexión.',
      );
    }
  },
};
