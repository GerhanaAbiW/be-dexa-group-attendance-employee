export interface EventEnvelope<T> {
  eventId: string;
  eventType: string;
  occurredAt: string;
  source: 'attendance-service' | 'monitoring-service';
  payload: T;
}
