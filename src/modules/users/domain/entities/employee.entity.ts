export interface EmployeeProps {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  position: string;
  phoneNumber: string | null;
  photoUrl: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class Employee {
  constructor(private readonly props: EmployeeProps) {}

  get id() {
    return this.props.id;
  }
  get email() {
    return this.props.email;
  }
  get passwordHash() {
    return this.props.passwordHash;
  }
  get isActive() {
    return this.props.isActive;
  }
  toPrimitives() {
    return { ...this.props };
  }
  toPublic() {
    const { passwordHash, ...employee } = this.props;
    void passwordHash;
    return employee;
  }
}
