# Cowboy (electric bikes)

Battery, range, location and trips of your Cowboy e-bike, read from the Cowboy cloud (the same service as the Cowboy app).

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Cowboy (electric bikes)** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab and fill in:

- **Email** and **Password** of your Cowboy account. One account per bike: to follow another bike, use the account of that bike.
- **Refresh interval**: how often the Cowboy cloud is read (60 s minimum, 300 s by default).
- **Low battery threshold**: level (%) under which the "Battery low" trigger fires (20 by default).

Save: the integration signs in and shows its connection status. The password is only used to sign in to Cowboy and is never written to the logs.

The **Test the connection** button signs in with the saved account and reports whether the bike was found.

## Devices

Go to the **Discovery** tab: the bike appears as one device, with:

- Battery (%), estimated remaining range (km) and battery health (%);
- Total distance (km) and total riding time (s);
- Last trip (title, distance, duration).

The position and the last-seen date of the bike are shown in the dashboard widget.

## Scenes and dashboards

- **Triggers**: _Battery low_ (the level dropped under the threshold, once until it is back above) and _Trip finished_ (a new trip is recorded: distance, duration and title are available as variables).
- **Action**: _Refresh the bike data_ reads the cloud now and returns the battery, the range and today's distance.
- **Widget** _Cowboy bike_: live battery and range, last trip, today's distance, position, and a refresh button.

## Notes

The Cowboy API is not official: it may change without notice. The service works worldwide.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-cowboy-electric-bikes/issues).
