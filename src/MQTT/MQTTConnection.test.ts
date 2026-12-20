import { mock } from 'jest-mock-extended';
import EventEmitter from 'events';
import { MqttClient } from 'mqtt';
import { BRIDGE_STATUS_TOPIC } from './bridgeStatusTopic';
import { MQTTConnection } from './MQTTConnection';

describe(MQTTConnection.name, () => {
  const buildSubject = () => {
    const client = mock<MqttClient>();
    return { client, connection: new MQTTConnection(client) };
  };

  describe('publish', () => {
    it('stringifies numbers', () => {
      const { client, connection } = buildSubject();
      connection.publish('topic', 61.7);
      expect(client.publish).toHaveBeenCalledWith('topic', '61.7', { qos: 1 });
    });

    it('stringifies booleans', () => {
      const { client, connection } = buildSubject();
      connection.publish('topic', true);
      expect(client.publish).toHaveBeenCalledWith('topic', 'true', { qos: 1 });
    });

    it('JSON-stringifies objects', () => {
      const { client, connection } = buildSubject();
      connection.publish('topic', { a: 1 });
      expect(client.publish).toHaveBeenCalledWith('topic', '{"a":1}', { qos: 1 });
    });

    it('passes strings through unchanged', () => {
      const { client, connection } = buildSubject();
      connection.publish('topic', 'already-a-string');
      expect(client.publish).toHaveBeenCalledWith('topic', 'already-a-string', { qos: 1 });
    });
  });

  describe('bridge status', () => {
    const buildClient = (connected: boolean) => {
      const client = new EventEmitter() as unknown as MqttClient & EventEmitter;
      Object.assign(client, { connected, publish: jest.fn(), subscribe: jest.fn() });
      return client;
    };

    it('announces the bridge as online when built on a connected client', () => {
      const client = buildClient(true);
      new MQTTConnection(client);
      expect(client.publish).toHaveBeenCalledWith(BRIDGE_STATUS_TOPIC, 'online', { qos: 1, retain: true });
    });

    it('announces the bridge as online again after a reconnect', () => {
      const client = buildClient(false);
      new MQTTConnection(client);
      expect(client.publish).not.toHaveBeenCalled();
      client.emit('connect');
      expect(client.publish).toHaveBeenCalledWith(BRIDGE_STATUS_TOPIC, 'online', { qos: 1, retain: true });
    });
  });
});
