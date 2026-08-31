# Dexa Group Attendance Employee Service

Microservice NestJS untuk aplikasi absensi karyawan. Service ini menangani login, profil, absen masuk/pulang, summary absensi, serta sinkronisasi event dengan monitoring service melalui RabbitMQ.

## Port aplikasi

| Komponen | URL/port |
| --- | --- |
| Attendance API | `http://localhost:3001` |
| Swagger UI | `http://localhost:3001/docs` |
| OpenAPI JSON | `http://localhost:3001/docs-json` |
| PostgreSQL attendance | `localhost:5433` |
| RabbitMQ AMQP | `localhost:5672` |
| RabbitMQ Management | `http://localhost:15672` |

RabbitMQ Management menggunakan username dan password `guest` untuk development lokal.

## Prasyarat

- Node.js 22 atau lebih baru.
- npm 10 atau lebih baru.
- Docker Desktop dengan Docker Engine aktif.
- Monitoring service berada di folder sejajar `be-dexa-group-monitoring-employee`.

## Cara menjalankan seluruh backend

Jalankan attendance service terlebih dahulu karena Docker Compose di repository ini menyediakan PostgreSQL attendance dan RabbitMQ yang digunakan oleh kedua service.

### 1. Siapkan attendance service

Buka PowerShell pertama:

```powershell
cd "D:\NestJs Project\be-dexa-group-attendance-employee"
Copy-Item .env.example .env
npm ci
docker compose up -d --wait
npm run prisma:generate
npm run prisma:deploy
npm run prisma:seed
npm run start:dev
```

Attendance API akan berjalan di `http://localhost:3001`.

### 2. Jalankan monitoring service

Buka PowerShell kedua:

```powershell
cd "D:\NestJs Project\be-dexa-group-monitoring-employee"
Copy-Item .env.example .env
npm ci
docker compose up -d --wait
npm run prisma:generate
npm run prisma:deploy
npm run prisma:seed
npm run start:dev
```

Monitoring API akan berjalan di `http://localhost:3002`.

## Akun seed

Jalankan `npm run prisma:seed` di folder masing-masing microservice terlebih dahulu.

| Aplikasi | Pengguna | Email | Password | Endpoint login |
| --- | --- | --- | --- | --- |
| Attendance | Karyawan | `employee@dexagroup.com` | `Employee123!` | `POST /api/v1/auth/login` |
| Monitoring | HRD | `hrd@dexagroup.com` | `HrdAdmin123!` | `POST /api/v1/auth/login` |

### 3. Coba login attendance

Akun yang dibuat oleh seed adalah akun **Attendance - Karyawan** pada tabel di atas.

Gunakan endpoint `POST /api/v1/auth/login`, kemudian kirim token dari respons sebagai header:

```text
Authorization: Bearer <accessToken>
```

## Konfigurasi environment

Konfigurasi utama berada di `.env`:

| Variabel | Fungsi |
| --- | --- |
| `PORT` | Port HTTP attendance service. |
| `APP_TIMEZONE` | Zona waktu tanggal kerja, default `Asia/Jakarta`. |
| `DATABASE_URL` | Koneksi PostgreSQL attendance. |
| `JWT_SECRET` | Secret penandatangan JWT, minimal 32 karakter. Ganti untuk production. |
| `JWT_EXPIRES_IN` | Masa berlaku token login. |
| `RABBITMQ_URL` | Koneksi RabbitMQ. |
| `RMQ_ATTENDANCE_QUEUE` | Queue event yang dikonsumsi attendance. |
| `RMQ_MONITORING_QUEUE` | Queue tujuan event monitoring. |
| `CORS_ORIGINS` | Daftar origin frontend, dipisahkan dengan koma. |
| `FIREBASE_PROJECT_ID` | Firebase project ID untuk penyimpanan foto profil. |
| `FIREBASE_STORAGE_BUCKET` | Nama bucket Firebase Storage, misalnya `project-id.firebasestorage.app`. |
| `FIREBASE_SERVICE_ACCOUNT_BASE64` | Isi file service-account Firebase dalam format Base64. |

Jangan commit file `.env` atau credential production.

### Konfigurasi Firebase Storage

Unduh service-account JSON dari Firebase Console, lalu konversi ke Base64 di PowerShell:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("C:\secure\firebase-service-account.json"))
```

Masukkan project, bucket, dan hasil Base64 ke `.env`:

```dotenv
FIREBASE_PROJECT_ID=nama-project-firebase
FIREBASE_STORAGE_BUCKET=nama-project-firebase.firebasestorage.app
FIREBASE_SERVICE_ACCOUNT_BASE64=hasil-base64-tanpa-tanda-kutip
```

Service account harus memiliki izin menulis objek ke Firebase Storage. Upload foto akan mengembalikan `503` dengan pesan konfigurasi jika bucket belum diatur.

## Endpoint utama

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| `GET` | `/api/v1/health` | Status API dan database. |
| `POST` | `/api/v1/auth/login` | Login karyawan. |
| `GET` | `/api/v1/profile` | Profil karyawan yang login. |
| `PATCH` | `/api/v1/profile` | Multipart untuk mengubah email, nama, nomor telepon, dan/atau upload foto. |
| `PATCH` | `/api/v1/profile/password` | Ganti password dengan old, new, dan confirm password. |
| `POST` | `/api/v1/attendances/check-in` | Absen masuk. |
| `POST` | `/api/v1/attendances/check-out` | Absen pulang. |
| `GET` | `/api/v1/attendances/summary` | Summary absensi berdasarkan date range dengan pagination. |

Endpoint selain health dan login membutuhkan Bearer token. Untuk retry absen yang aman, kirim UUID yang sama melalui header `Idempotency-Key`.

### Kontrak update profil

Kirim `multipart/form-data` ke `PATCH /api/v1/profile`. Semua field opsional, tetapi minimal satu perubahan wajib dikirim:

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `email` | text | Email baru dan harus unik. |
| `name` | text | Nama karyawan, 2-100 karakter. |
| `phoneNumber` | text | Nomor telepon Indonesia. |
| `photo` | file | Hanya PNG, JPG, atau JPEG; maksimal 5 MB. |

File foto diunggah oleh backend ke Firebase Storage. Nilai `photoUrl` pada respons dan `GET /api/v1/profile` adalah link unduhan Firebase, sehingga frontend tidak perlu mengunggah file langsung ke Firebase.

### Kontrak ganti password

Kirim JSON ke `PATCH /api/v1/profile/password`:

```json
{
  "oldPassword": "Employee123!",
  "newPassword": "Employee456!",
  "confirmPassword": "Employee456!"
}
```

Ketiga field wajib diisi, minimal 8 karakter dan maksimal 72 karakter. `confirmPassword` harus sama dengan `newPassword`, sedangkan password baru harus berbeda dari password lama.

### Pagination summary

Contoh request:

```text
GET /api/v1/attendances/summary?from=2026-08-01&to=2026-08-31&page=1&limit=10
```

`page` memiliki default `1`, sedangkan `limit` default `10` dan maksimum `100`. Data diurutkan dari tanggal terbaru. Respons menyertakan `pagination.page`, `limit`, `total`, `totalPages`, `hasNextPage`, dan `hasPreviousPage`.

## Swagger, OpenAPI, dan frontend code generation

Swagger UI tersedia setelah service berjalan di `http://localhost:3001/docs`.

File OpenAPI yang sudah digenerate tersedia di `documentation/openapi.json`. Generate ulang setelah mengubah controller atau DTO:

```powershell
npm run openapi:generate
```

Contoh code generation menggunakan Orval dari project frontend:

```powershell
npx orval --input "..\be-dexa-group-attendance-employee\documentation\openapi.json" --output src/api/attendance.ts
```

## Bruno API collection

1. Buka Bruno dan pilih **Open Collection**.
2. Pilih folder `documentation/bruno`.
3. Aktifkan environment `local`.
4. Jalankan request **Login Employee** terlebih dahulu. Script collection otomatis menyimpan `accessToken`.
5. Pada request **Update Profile**, aktifkan field `photo` yang diawali `~` dan pilih file lokal jika ingin menguji upload foto.

## Perintah development

```powershell
npm run start:dev          # development dengan watch mode
npm run build              # compile production
npm run start:prod         # jalankan hasil build
npm run lint               # pemeriksaan ESLint
npm test -- --runInBand    # unit test
npm run prisma:generate    # generate Prisma Client
npm run prisma:deploy      # apply migration yang tersedia
npm run prisma:seed        # buat akun contoh
npm run openapi:generate   # generate documentation/openapi.json
```

## Alur RabbitMQ

Attendance service mengonsumsi event `employee.created`, `employee.updated`, dan `employee.deactivated`. Service ini memublikasikan `attendance.recorded` dan `employee.profile.updated` untuk membentuk read model, audit log, dan notifikasi pada monitoring service.

## Menghentikan service

Hentikan proses NestJS dengan `Ctrl+C`, kemudian hentikan container:

```powershell
docker compose down
```

Data tetap tersimpan di Docker volume. Gunakan `docker compose down -v` hanya jika data lokal memang boleh dihapus.

## Troubleshooting

### Docker tidak dapat terhubung

Pastikan Docker Desktop sudah aktif. Error yang menyebut `dockerDesktopLinuxEngine` biasanya berarti Docker Engine belum berjalan.

### Port sudah digunakan

Periksa port `3001`, `5433`, `5672`, dan `15672`, atau ubah mapping port dan nilai `.env` secara konsisten.

### Prisma tidak dapat terhubung

```powershell
docker compose ps
npm run prisma:deploy
```

### Event tidak masuk ke monitoring

- Pastikan kedua NestJS service sedang berjalan.
- Pastikan `RABBITMQ_URL` dan nama queue sama pada kedua `.env`.
- Periksa queue melalui `http://localhost:15672`.

## Dokumentasi tambahan

- `documentation/ARCHITECTURE.md`: bounded context dan kontrak event.
- `documentation/openapi.json`: kontrak API frontend.
- `documentation/bruno`: collection Bruno.
- `documentation/attendance-erd.drawio`: ERD diagrams.net.
