// Retained 'online' on connect, 'offline' as the MQTT last will. Every entity lists it as an
// availability topic, so Home Assistant marks everything unavailable when the bridge goes away.
export const BRIDGE_STATUS_TOPIC = 'smartbed-mqtt/status';
