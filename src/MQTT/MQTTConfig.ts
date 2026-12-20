import { BRIDGE_STATUS_TOPIC } from './bridgeStatusTopic';
import { IClientOptions } from 'mqtt/types/lib/client';

export default {
  host: process.env.MQTTHOST,
  port: process.env.MQTTPORT,
  username: process.env.MQTTUSER,
  password: process.env.MQTTPASSWORD,
  will: {
    topic: BRIDGE_STATUS_TOPIC,
    payload: Buffer.from('offline'),
    qos: 1,
    retain: true,
  },
} as IClientOptions;
