# Attendance service architecture

## Bounded context

Service ini memiliki database `dexa_attendance` sendiri dan bertanggung jawab pada kredensial karyawan serta pencatatan absensi. Master karyawan berasal dari monitoring service lewat queue `attendance.events`.

## Event RabbitMQ

### Dikonsumsi

- `employee.created`: membuat akun lokal dan hash `initialPassword`.
- `employee.updated`: menyinkronkan profil/master dan opsional hash `resetPassword`.
- `employee.deactivated`: menonaktifkan login.

### Dipublikasikan ke `monitoring.events`

- `employee.profile.updated`: audit dan trigger notifikasi Firebase admin.
- `attendance.recorded`: membentuk read model absensi monitoring.

Semua pesan memakai envelope `eventId`, `eventType`, `occurredAt`, `source`, dan `payload`. Endpoint absensi menerima `Idempotency-Key` agar retry HTTP tidak membuat duplikasi.
