// Dokumentasi OpenAPI 3.0 untuk GamePay API + halaman Swagger UI (tanpa paket tambahan, aman untuk Vercel)

const bearer = [{ bearerAuth: [] }];
const json = (schema) => ({ "application/json": { schema } });
const ref = (n) => ({ $ref: `#/components/schemas/${n}` });
const body = (schema, required = true) => ({ required, content: json(schema) });
const idParam = (nama = "id", desc = "ID data") => ({
  name: nama, in: "path", required: true, description: desc, schema: { type: "integer", example: 1 }
});
const q = (nama, desc, example) => ({ name: nama, in: "query", required: false, description: desc, schema: { type: "string", example } });

const sukses = (data, desc = "Berhasil", example = "OK") => ({
  description: desc,
  content: json({
    type: "object",
    properties: {
      success: { type: "boolean", example: true },
      message: { type: "string", example },
      data: data || { nullable: true, example: null }
    }
  })
});
const galat = (desc) => ({ description: desc, content: json(ref("Error")) });
const R = {
  400: galat("Input tidak valid"),
  401: galat("Token tidak ada, tidak valid, atau kedaluwarsa"),
  403: galat("Akses ditolak (role tidak sesuai)"),
  404: galat("Data tidak ditemukan"),
  409: galat("Konflik data (duplikat atau masih dipakai data lain)")
};
const pilih = (...kode) => Object.fromEntries(kode.map((k) => [k, R[k]]));

const spec = {
  openapi: "3.0.3",
  info: {
    title: "GamePay API",
    version: "1.0.0",
    description:
      "REST API aplikasi top up game GamePay (Node.js, Express, Sequelize, PostgreSQL).\n\n" +
      "**Cara mencoba endpoint yang butuh login:** jalankan `POST /auth/login`, salin `accessToken` dari respons, " +
      "klik tombol **Authorize** di kanan atas, tempel token (tanpa kata Bearer), lalu **Authorize**.\n\n" +
      "Akun Admin contoh: `admin@gamepay.local` / `admin12345`."
  },
  servers: [{ url: "/api", description: "Server saat ini" }],
  tags: [
    { name: "Auth", description: "Registrasi, login, refresh token, logout" },
    { name: "Game", description: "Kelola game (ubah: Admin)" },
    { name: "Paket", description: "Kelola paket top up (ubah: Admin)" },
    { name: "Pesanan", description: "Pesanan top up, bukti bayar, dan verifikasi" },
    { name: "Pengguna", description: "Kelola pengguna (Admin)" },
    { name: "Profil", description: "Profil pengguna yang sedang login" }
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT", description: "Access token dari /auth/login" }
    },
    schemas: {
      Error: {
        type: "object",
        properties: { success: { type: "boolean", example: false }, message: { type: "string", example: "Pesan galat" } }
      },
      User: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 }, nama: { type: "string", example: "Budi" },
          email: { type: "string", example: "budi@x.com" }, no_hp: { type: "string", example: "081234567890" },
          role: { type: "string", enum: ["ADMIN", "PELANGGAN"] }, is_active: { type: "boolean", example: true }
        }
      },
      RegisterRequest: {
        type: "object", required: ["nama", "email", "no_hp", "password"],
        properties: {
          nama: { type: "string", example: "Budi" }, email: { type: "string", example: "budi@x.com" },
          no_hp: { type: "string", example: "081234567890" }, password: { type: "string", minLength: 8, example: "password123" }
        }
      },
      LoginRequest: {
        type: "object", required: ["email", "password"],
        properties: { email: { type: "string", example: "admin@gamepay.local" }, password: { type: "string", example: "admin12345" } }
      },
      LoginResponse: {
        type: "object",
        properties: { accessToken: { type: "string" }, refreshToken: { type: "string" }, user: ref("User") }
      },
      RefreshRequest: {
        type: "object", required: ["refreshToken"], properties: { refreshToken: { type: "string" } }
      },
      Game: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 }, nama: { type: "string", example: "Battle Arena X" },
          developer: { type: "string", example: "Studio Nusantara" }, kategori: { type: "string", example: "MOBA" },
          deskripsi: { type: "string", example: "Game arena 5v5" }, is_active: { type: "boolean", example: true },
          created_at: { type: "string", format: "date-time" }, updated_at: { type: "string", format: "date-time" }
        }
      },
      GameInput: {
        type: "object", required: ["nama", "developer", "kategori"],
        properties: {
          nama: { type: "string", example: "Game Baru" }, developer: { type: "string", example: "Dev Studio" },
          kategori: { type: "string", example: "Puzzle" }, deskripsi: { type: "string", example: "Deskripsi singkat" },
          is_active: { type: "boolean", example: true }
        }
      },
      Paket: {
        type: "object",
        properties: {
          id: { type: "integer", example: 2 }, game_id: { type: "integer", example: 1 },
          nama_paket: { type: "string", example: "Reguler 150" }, jumlah: { type: "integer", example: 150 },
          harga: { type: "integer", example: 40000 }, is_active: { type: "boolean", example: true }
        }
      },
      PaketInput: {
        type: "object", required: ["game_id", "nama_paket", "jumlah", "harga"],
        properties: {
          game_id: { type: "integer", example: 1 }, nama_paket: { type: "string", example: "Paket Baru" },
          jumlah: { type: "integer", minimum: 1, example: 100 }, harga: { type: "integer", minimum: 1, example: 25000 },
          is_active: { type: "boolean", example: true }
        }
      },
      Pesanan: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 }, user_id: { type: "integer" }, paket_id: { type: "integer" },
          id_akun_game: { type: "string", example: "player123" }, total: { type: "integer", example: 40000 },
          bukti_path: { type: "string", nullable: true, example: "api/transactions/1/bukti" },
          status: { type: "string", enum: ["MENUNGGU_PEMBAYARAN", "MENUNGGU_VERIFIKASI", "DIPROSES", "SELESAI", "DITOLAK", "DIBATALKAN"] },
          alasan_tolak: { type: "string", nullable: true },
          created_at: { type: "string", format: "date-time" }, updated_at: { type: "string", format: "date-time" },
          nama_pelanggan: { type: "string", example: "Budi" }, nama_paket: { type: "string", example: "Reguler 150" },
          jumlah: { type: "integer", example: 150 }, game_id: { type: "integer" }, nama_game: { type: "string", example: "Battle Arena X" }
        }
      },
      PesananInput: {
        type: "object", required: ["paket_id", "id_akun_game"],
        properties: {
          paket_id: { type: "integer", example: 2 },
          id_akun_game: { type: "string", description: "5-20 karakter huruf/angka", example: "player123" }
        }
      },
      AkunInput: {
        type: "object", required: ["id_akun_game"], properties: { id_akun_game: { type: "string", example: "player456" } }
      },
      StatusInput: {
        type: "object", required: ["status"],
        properties: {
          status: { type: "string", enum: ["DIPROSES", "DITOLAK", "SELESAI", "DIBATALKAN"], example: "DIPROSES" },
          alasan_tolak: { type: "string", description: "Wajib bila status DITOLAK", example: "Bukti buram, unggah ulang" }
        }
      },
      UserInput: {
        type: "object", required: ["nama", "email", "no_hp", "password"],
        properties: {
          nama: { type: "string", example: "Pengguna Baru" }, email: { type: "string", example: "baru@x.com" },
          no_hp: { type: "string", example: "081111111111" }, password: { type: "string", minLength: 8, example: "password123" },
          role: { type: "string", enum: ["ADMIN", "PELANGGAN"], example: "PELANGGAN" }, is_active: { type: "boolean", example: true }
        }
      },
      UserUpdate: {
        type: "object", required: ["nama", "no_hp"],
        properties: {
          nama: { type: "string", example: "Nama Baru" }, no_hp: { type: "string", example: "082222222222" },
          password: { type: "string", description: "Kosongkan bila tidak diubah", example: "" },
          role: { type: "string", enum: ["ADMIN", "PELANGGAN"] }, is_active: { type: "boolean" }
        }
      },
      ProfilUpdate: {
        type: "object", required: ["nama", "no_hp"],
        properties: {
          nama: { type: "string", example: "Budi Santoso" }, no_hp: { type: "string", example: "081234567890" },
          password_lama: { type: "string" }, password_baru: { type: "string", minLength: 8 }
        }
      },
      IdBaru: { type: "object", properties: { id: { type: "integer", example: 10 } } }
    }
  },
  paths: {
    "/auth/register": {
      post: {
        tags: ["Auth"], summary: "Registrasi Pelanggan baru", description: "Password minimal 8 karakter, email harus unik.",
        requestBody: body(ref("RegisterRequest")),
        responses: { 201: sukses({ type: "object", properties: { id: { type: "integer" }, email: { type: "string" } } }, "Registrasi berhasil", "Registrasi berhasil, silakan login"), ...pilih(400, 409) }
      }
    },
    "/auth/login": {
      post: {
        tags: ["Auth"], summary: "Login", description: "Mengembalikan access token (JWT) dan refresh token.",
        requestBody: body(ref("LoginRequest")),
        responses: { 200: sukses(ref("LoginResponse"), "Login berhasil", "Login berhasil."), 400: R[400], 401: galat("Email atau password salah"), 403: galat("Akun dinonaktifkan") }
      }
    },
    "/auth/refresh": {
      post: {
        tags: ["Auth"], summary: "Perbarui access token", description: "Menukar refresh token yang masih berlaku dengan access token baru.",
        requestBody: body(ref("RefreshRequest")),
        responses: { 200: sukses({ type: "object", properties: { accessToken: { type: "string" } } }, "Token diperbarui"), 400: R[400], 401: galat("Refresh token tidak valid atau sudah dicabut") }
      }
    },
    "/auth/logout": {
      post: {
        tags: ["Auth"], summary: "Logout (cabut refresh token)",
        requestBody: body(ref("RefreshRequest")),
        responses: { 200: sukses(null, "Logout berhasil") }
      }
    },

    "/games": {
      get: {
        tags: ["Game"], summary: "Daftar game", security: bearer,
        description: "Pelanggan hanya melihat game aktif. Admin melihat semua.",
        parameters: [q("q", "Cari nama atau kategori game", "arena")],
        responses: { 200: sukses({ type: "array", items: ref("Game") }), ...pilih(401) }
      },
      post: {
        tags: ["Game"], summary: "Tambah game (Admin)", security: bearer, requestBody: body(ref("GameInput")),
        responses: { 201: sukses(ref("IdBaru"), "Game ditambahkan"), ...pilih(400, 401, 403, 409) }
      }
    },
    "/games/{id}": {
      get: {
        tags: ["Game"], summary: "Detail game", security: bearer, parameters: [idParam()],
        responses: { 200: sukses(ref("Game")), ...pilih(401, 404) }
      },
      put: {
        tags: ["Game"], summary: "Ubah game (Admin)", security: bearer, parameters: [idParam()], requestBody: body(ref("GameInput")),
        responses: { 200: sukses(null, "Game diperbarui"), ...pilih(400, 401, 403, 404, 409) }
      },
      delete: {
        tags: ["Game"], summary: "Hapus game (Admin)", description: "Ditolak (409) bila game sudah memiliki transaksi.",
        security: bearer, parameters: [idParam()],
        responses: { 200: sukses(null, "Game dihapus"), ...pilih(401, 403, 404, 409) }
      }
    },

    "/packages": {
      get: {
        tags: ["Paket"], summary: "Daftar paket", security: bearer,
        description: "Diurutkan dari harga termurah. Pelanggan hanya melihat paket aktif milik game aktif.",
        parameters: [
          { name: "game_id", in: "query", required: false, description: "Filter berdasarkan game", schema: { type: "integer", example: 1 } },
          q("q", "Cari nama paket", "reguler")
        ],
        responses: { 200: sukses({ type: "array", items: ref("Paket") }), ...pilih(401) }
      },
      post: {
        tags: ["Paket"], summary: "Tambah paket (Admin)", security: bearer, requestBody: body(ref("PaketInput")),
        responses: { 201: sukses(ref("IdBaru"), "Paket ditambahkan"), ...pilih(400, 401, 403, 404) }
      }
    },
    "/packages/{id}": {
      get: {
        tags: ["Paket"], summary: "Detail paket", security: bearer, parameters: [idParam()],
        responses: { 200: sukses(ref("Paket")), ...pilih(401, 404) }
      },
      put: {
        tags: ["Paket"], summary: "Ubah paket (Admin)", security: bearer, parameters: [idParam()], requestBody: body(ref("PaketInput")),
        responses: { 200: sukses(null, "Paket diperbarui"), ...pilih(400, 401, 403, 404) }
      },
      delete: {
        tags: ["Paket"], summary: "Hapus paket (Admin)", description: "Ditolak (409) bila paket sudah dipakai transaksi.",
        security: bearer, parameters: [idParam()],
        responses: { 200: sukses(null, "Paket dihapus"), ...pilih(401, 403, 404, 409) }
      }
    },

    "/transactions": {
      post: {
        tags: ["Pesanan"], summary: "Buat pesanan (Pelanggan)", security: bearer,
        description: "Total dihitung server dari harga paket. Status awal MENUNGGU_PEMBAYARAN.",
        requestBody: body(ref("PesananInput")),
        responses: { 201: sukses(ref("Pesanan"), "Pesanan dibuat", "Pesanan dibuat."), ...pilih(400, 401, 403, 404) }
      },
      get: {
        tags: ["Pesanan"], summary: "Daftar pesanan", security: bearer,
        description: "Pelanggan: pesanan milik sendiri. Admin: semua pesanan. Pencarian Pelanggan berdasarkan nomor atau nama game, Admin berdasarkan nomor atau nama pelanggan.",
        parameters: [
          q("q", "Cari nomor pesanan (mis. GP-000001) atau nama", "arena"),
          { name: "status", in: "query", required: false, schema: { type: "string", enum: ["MENUNGGU_PEMBAYARAN", "MENUNGGU_VERIFIKASI", "DIPROSES", "SELESAI", "DITOLAK", "DIBATALKAN"] } }
        ],
        responses: { 200: sukses({ type: "array", items: ref("Pesanan") }), ...pilih(401) }
      }
    },
    "/transactions/{id}": {
      get: {
        tags: ["Pesanan"], summary: "Detail pesanan", security: bearer, parameters: [idParam()],
        responses: { 200: sukses(ref("Pesanan")), ...pilih(401, 404) }
      },
      put: {
        tags: ["Pesanan"], summary: "Ubah ID akun game (Pelanggan)", security: bearer, parameters: [idParam()],
        description: "Hanya saat status MENUNGGU_PEMBAYARAN.", requestBody: body(ref("AkunInput")),
        responses: { 200: sukses(null, "ID akun game diperbarui"), ...pilih(400, 401, 403, 404) }
      },
      delete: {
        tags: ["Pesanan"], summary: "Hapus pesanan", security: bearer, parameters: [idParam()],
        description: "Hanya status SELESAI, DITOLAK, atau DIBATALKAN. Pelanggan: hilang dari riwayatnya. Admin: dihapus permanen.",
        responses: { 200: sukses(null, "Pesanan dihapus"), ...pilih(400, 401, 404) }
      }
    },
    "/transactions/{id}/proof": {
      post: {
        tags: ["Pesanan"], summary: "Unggah bukti pembayaran (Pelanggan)", security: bearer, parameters: [idParam()],
        description: "File JPG atau PNG maksimal 2 MB. Status menjadi MENUNGGU_VERIFIKASI. Boleh diunggah ulang saat DITOLAK.",
        requestBody: {
          required: true,
          content: { "multipart/form-data": { schema: { type: "object", required: ["bukti"], properties: { bukti: { type: "string", format: "binary" } } } } }
        },
        responses: { 200: sukses({ type: "object", properties: { bukti_path: { type: "string" } } }, "Bukti terkirim"), ...pilih(400, 401, 403, 404) }
      }
    },
    "/transactions/{id}/bukti": {
      get: {
        tags: ["Pesanan"], summary: "Ambil gambar bukti pembayaran", security: bearer, parameters: [idParam()],
        description: "Hanya pemilik pesanan dan Admin.",
        responses: {
          200: { description: "Gambar bukti", content: { "image/jpeg": { schema: { type: "string", format: "binary" } }, "image/png": { schema: { type: "string", format: "binary" } } } },
          ...pilih(401, 404)
        }
      }
    },
    "/transactions/{id}/status": {
      patch: {
        tags: ["Pesanan"], summary: "Ubah status pesanan", security: bearer, parameters: [idParam()],
        description:
          "Alur: MENUNGGU_VERIFIKASI -> DIPROSES / DITOLAK (Admin); DIPROSES -> SELESAI (Admin); " +
          "DIBATALKAN dilakukan Pelanggan sebelum DIPROSES. DITOLAK wajib menyertakan alasan_tolak.",
        requestBody: body(ref("StatusInput")),
        responses: { 200: sukses(null, "Status diperbarui"), ...pilih(400, 401, 403, 404) }
      }
    },

    "/users": {
      get: {
        tags: ["Pengguna"], summary: "Daftar pengguna (Admin)", security: bearer,
        parameters: [q("q", "Cari nama atau email", "budi")],
        responses: { 200: sukses({ type: "array", items: ref("User") }), ...pilih(401, 403) }
      },
      post: {
        tags: ["Pengguna"], summary: "Tambah pengguna (Admin)", security: bearer, requestBody: body(ref("UserInput")),
        responses: { 201: sukses(ref("IdBaru"), "Pengguna ditambahkan"), ...pilih(400, 401, 403, 409) }
      }
    },
    "/users/{id}": {
      put: {
        tags: ["Pengguna"], summary: "Ubah pengguna (Admin)", security: bearer, parameters: [idParam()], requestBody: body(ref("UserUpdate")),
        responses: { 200: sukses(null, "Pengguna diperbarui"), ...pilih(400, 401, 403, 404) }
      },
      delete: {
        tags: ["Pengguna"], summary: "Hapus pengguna (Admin)", security: bearer, parameters: [idParam()],
        description: "Ditolak bila akun sendiri (400) atau pengguna sudah memiliki transaksi (409).",
        responses: { 200: sukses(null, "Pengguna dihapus"), ...pilih(400, 401, 403, 404, 409) }
      }
    },
    "/profile": {
      get: {
        tags: ["Profil"], summary: "Profil saya", security: bearer,
        responses: { 200: sukses(ref("User")), ...pilih(401, 404) }
      },
      put: {
        tags: ["Profil"], summary: "Ubah profil / ganti password", security: bearer, requestBody: body(ref("ProfilUpdate")),
        description: "Untuk ganti password isi password_lama dan password_baru (minimal 8 karakter).",
        responses: { 200: sukses(null, "Profil diperbarui"), ...pilih(400, 401, 404) }
      }
    }
  }
};

const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>GamePay API - Dokumentasi</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui.css" />
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui-bundle.js"></script>
  <script>
    window.onload = function () {
      window.ui = SwaggerUIBundle({
        url: "/api-docs.json",
        dom_id: "#swagger-ui",
        persistAuthorization: true,
        displayRequestDuration: true,
        tryItOutEnabled: true
      });
    };
  </script>
</body>
</html>`;

module.exports = { spec, html };