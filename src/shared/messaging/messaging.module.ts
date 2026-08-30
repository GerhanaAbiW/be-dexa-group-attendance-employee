import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { MONITORING_EVENT_BUS, RabbitMqPublisher } from './rabbitmq.publisher';

@Global()
@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: MONITORING_EVENT_BUS,
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
          transport: Transport.RMQ,
          options: {
            urls: [config.getOrThrow<string>('RABBITMQ_URL')],
            queue: config.getOrThrow<string>('RMQ_MONITORING_QUEUE'),
            queueOptions: { durable: true },
          },
        }),
      },
    ]),
  ],
  providers: [RabbitMqPublisher],
  exports: [RabbitMqPublisher],
})
export class MessagingModule {}
