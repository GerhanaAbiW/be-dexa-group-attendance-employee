export enum AttendanceKind {
  CHECK_IN = 'CHECK_IN',
  CHECK_OUT = 'CHECK_OUT',
}

export interface AttendanceProps {
  id: string;
  employeeId: string;
  type: AttendanceKind;
  occurredAt: Date;
  workDate: Date;
  idempotencyKey: string;
  createdAt: Date;
}

export class Attendance {
  constructor(private readonly props: AttendanceProps) {}
  get id() {
    return this.props.id;
  }
  toPrimitives() {
    return { ...this.props };
  }
}
