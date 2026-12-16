# Cowboy (electric bikes)

Batería, autonomía, ubicación y viajes de su bici eléctrica Cowboy, leídos desde la nube de Cowboy (el mismo servicio que la app de Cowboy).

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Cowboy (electric bikes)** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abra la pestaña **Configuración** e introduzca:

- el **correo** y la **contraseña** de su cuenta Cowboy. Una cuenta por bici: para seguir otra bici, use la cuenta de esa bici;
- el **intervalo de actualización**: frecuencia de lectura de la nube Cowboy (mínimo 60 s, 300 s por defecto);
- el **umbral de batería baja**: nivel (%) bajo el cual se activa el disparador «Batería baja» (20 por defecto).

Guarde: la integración inicia sesión y muestra su estado de conexión. La contraseña solo sirve para iniciar sesión en Cowboy y nunca se escribe en los registros.

El botón **Probar la conexión** inicia sesión con la cuenta guardada e indica si se encontró la bicicleta.

## Dispositivos

En la pestaña **Descubrimiento** aparece la bici como un dispositivo, con:

- batería (%), autonomía restante estimada (km) y salud de la batería (%);
- distancia total (km) y tiempo total de conducción (s);
- último viaje (título, distancia, duración).

La posición y la última conexión de la bici se muestran en el widget del panel.

## Escenas y paneles

- **Disparadores**: _Batería baja_ (el nivel bajó del umbral, una sola vez hasta que vuelva a subir) y _Viaje terminado_ (se registra un viaje nuevo: distancia, duración y título están disponibles como variables).
- **Acción**: _Actualizar los datos de la bici_ lee la nube al instante y devuelve la batería, la autonomía y la distancia de hoy.
- **Widget** _Bici Cowboy_: batería y autonomía en directo, último viaje, distancia de hoy, posición y un botón de actualizar.

## Notas

La API de Cowboy no es oficial: puede cambiar sin previo aviso. El servicio funciona en todo el mundo.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-cowboy-electric-bikes/issues).
