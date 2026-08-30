import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { randomUUID } from 'crypto';
import { firstValueFrom } from 'rxjs';
import { EventEnvelope } from './event-envelope';

export const MONITORING_EVENT_BUS = 'MONITORING_EVENT_BUS';

@Injectable()
export class RabbitMqPublisher {
  private readonly logger = new Logger(RabbitMqPublisher.name);

  constructor(@Inject(MONITORING_EVENT_BUS) private readonly client: ClientProxy) {}

  async publish<T>(eventType: string, payload: T): Promise<void> {
    const event: EventEnvelope<T> = {
      eventId: randomUUID(),
      eventType,
      occurredAt: new Date().toISOString(),
      source: 'attendance-service',
      payload,
    };
    try {
      await firstValueFrom(this.client.emit(eventType, event));
    } catch (error) {
      this.logger.error(
        `Failed to publish ${eventType}`,
        error instanceof Error ? error.stack : undefined,
      );
    }
  }
}
