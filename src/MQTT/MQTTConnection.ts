import { BRIDGE_STATUS_TOPIC } from './bridgeStatusTopic';
import { logError, logInfo } from '@utils/logger';
import EventEmitter from 'events';
import { MqttClient } from 'mqtt';
import { IMQTTConnection } from './IMQTTConnection';

export class MQTTConnection extends EventEmitter implements IMQTTConnection {
  private subscribedTopics: string[] = [];

  constructor(private client: MqttClient) {
    super();

    // connectToMQTT only builds this once the first 'connect' has fired, so announce now as well
    // as on every reconnect. Entities list this topic in their availability.
    if (client.connected) this.publishBridgeOnline();

    client.on('connect', () => {
      logInfo('[MQTT] Connected');
      this.publishBridgeOnline();
      this.emit('connect');
    });

    client.on('reconnect', () => {
      logInfo('[MQTT] Reconnecting...');
    });

    client.on('disconnect', client.removeAllListeners);

    client.on('error', (error) => {
      logError('[MQTT] Error', error);
    });

    client.on('message', (topic, message) => {
      this.emit(topic, message.toString());
    });
    this.setMaxListeners(0);
  }

  private publishBridgeOnline() {
    this.client.publish(BRIDGE_STATUS_TOPIC, 'online', { qos: 1, retain: true });
  }

  publish(topic: string, message: any) {
    if (message instanceof Object) {
      message = JSON.stringify(message);
    } else if (typeof message === 'number' || typeof message === 'boolean') {
      message = String(message);
    }
    this.client.publish(topic, message, { qos: 1 });
  }

  subscribe(topic: string) {
    if (!this.subscribedTopics.includes(topic)) {
      this.client.subscribe(topic);
      this.subscribedTopics.push(topic);
    }
  }

  unsubscribe(topic: string) {
    const index = this.subscribedTopics.indexOf(topic);
    if (index !== -1) {
      this.client.unsubscribe(topic);
      this.subscribedTopics.splice(index, 1);
    }
  }
}
