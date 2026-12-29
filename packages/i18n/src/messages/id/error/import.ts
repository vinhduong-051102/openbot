import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/import";

export const messages = {
  "error.import.sessionAccount": "Periksa akun untuk {name}",
  "error.import.sessionEffort":
    "{name}: server ini tidak menyediakan tingkat upaya penalaran {effort}, jadi yang bawaan digunakan.",
  "error.import.sessionExcluded": "File pribadi yang dikecualikan: {count}",
  "error.import.sessionFileLeftOut":
    "Ditinggalkan di komputer yang menyimpan sesi ini karena mungkin berisi kata sandi atau kunci: {name}",
  "error.import.sessionFileRefused": "Tidak disinkronkan karena sesi tidak dapat memuat file terkompresi: {name}",
  "error.import.sessionFolderLeftOut":
    "Tidak disinkronkan karena pilihan Anda di komputer yang menyimpan sesi ini: {name}",
  "error.import.sessionMoreLeftOut": "Item lain yang ditinggalkan di komputer yang menyimpan sesi ini: {count}",
  "error.import.sessionFilesStay":
    "Beberapa file tidak ada dalam data yang disinkronkan. OpenBot tidak mengubahnya. File itu masih ada di komputer ini di {path}",
  "error.import.sessionFileMissing":
    "File terlampir {name} tidak ditemukan. Hapus dari obrolan atau pulihkan file tersebut.",
  "error.import.sessionSecretFound":
    "Item ini mungkin berisi kata sandi atau kunci, jadi tidak ada yang dikirim: {name}",
  "error.import.sessionOverLimit":
    "Ukuran sesi {size}, sedangkan batasnya {limit}. Matikan sinkronisasi untuk folder besar. Terbesar: {items}",
  "error.import.sessionFoldersDamaged":
    "Daftar folder yang tidak disinkronkan tidak dapat dibaca, jadi tidak ada yang dikirim. Perbaiki atau hapus {name} di folder data OpenBot.",
  "error.import.sessionFoldersFailed": "Gagal membaca folder sesi ini. Coba lagi.",
  "error.import.sessionMasked":
    "Item dengan teks tersembunyi dalam cadangan ini: {count}. OpenBot mengganti teks yang tampak seperti kata sandi atau kunci dengan [redacted]. Cadangan tidak berisi teks aslinya, jadi simpan ruang kerja asli jika Anda memerlukannya.",
  "error.import.sessionMaskedBefore":
    "Cadangan ini melanjutkan versi dengan teks tersembunyi. Teks asli hanya ada di ruang kerja tempat teks itu ditulis, jadi simpan ruang kerja tersebut jika Anda memerlukannya.",
  "error.import.sessionConflict":
    "Perubahan lokal mungkin belum terkirim. Untuk menghindari konflik, ruang kerja saat ini akan disimpan terpisah. Periksa pengaturan server bersama sebelum memulihkan.",
  "error.import.sessionSignIn": "Masuk lagi ke {name}",
  "error.import.sessionTimezoneKept":
    "Mempertahankan zona waktu server ini yang belum terkirim, {local}, alih-alih {remote} dari cadangan.",
  "error.import.sessionSettingKept": "Mempertahankan pengaturan server ini yang belum terkirim: {detail}",
  "error.import.sessionSettingNotApplied":
    "Pengaturan tidak diterapkan seperti dalam cadangan, jadi impor tidak diterima: {detail}",
  "error.import.sessionSettingsCopy":
    "Sebelum impor, OpenBot menyimpan salinan pengaturan server ini saat ini di {path}",
  "error.import.sessionIdentityKept": "Mempertahankan nama dan logo server ini.",
  "error.import.sessionSetting.timezone": "Zona waktu",
  "error.import.sessionSetting.personality": "Gaya respons",
  "error.import.sessionSetting.sharedInstructions": "Instruksi bersama",
  "error.import.sessionSetting.busyMessageMode": "Pesan saat agen bekerja",
  "error.import.sessionSetting.agentDefaults": "Pengaturan bawaan agen",
  "error.import.sessionSetting.memoryLimit": "Batas memori",
  "error.import.sessionSetting.skillLimit": "Batas keahlian",
  "error.import.sessionSetting.memoryReview": "Tinjauan memori",
  "error.import.sessionSetting.skillLearning": "Pembelajaran keahlian",
  "error.import.sessionSetting.promptCacheTtl": "Cache prompt",
  "error.import.sessionSetting.ownerNotificationLevel": "Notifikasi pemilik",
  "error.import.sessionSetting.browsingMemory": "Memori penelusuran",
  "error.import.sessionSetting.claudeUserSetup": "Konfigurasi pengguna Claude",
  "error.import.sessionSetting.cacheExpiryCompaction": "Pemadatan sebelum cache kedaluwarsa",
  "error.import.sessionSetting.backgroundCompaction": "Pemadatan di latar belakang",
  "error.import.sessionSetting.appStudio": "App Studio",
  "error.import.sessionSetting.promptSuggestions": "Saran prompt",
  "error.import.sessionSetting.mediaApprovalCredits": "Kredit persetujuan media",
  "error.import.sessionSetting.claudeCompactWindow": "Ukuran konteks Claude",
  "error.import.sessionSetting.contextCompactionSizes": "Ukuran konteks",
  "error.import.sessionSetting.machineAlerts": "Peringatan komputer",
  "error.import.sessionSetting.modelVisibility": "Model tersembunyi",
  "error.import.sessionSetting.turnLimits": "Batas kerja",
  "error.import.sessionSetting.googleAppsUsage": "Batas kredit aplikasi Google",
  "error.import.sessionSetting.memberNotifications": "Notifikasi anggota",
  "error.import.manifestNotJson": "{manifest} bukan JSON yang valid.",
  "error.import.notAgentExport": "{manifest} bukan hasil ekspor agen OpenBot.",
  "error.import.newerExportSkill":
    "Ekspor ini dibuat dengan keahlian ekspor yang lebih baru. Perbarui OpenBot dan coba lagi.",
  "error.import.noAgents": "Tidak ada agen dalam ekspor.",
  "error.import.tooManyAgents": "Ekspor berisi lebih dari {limit} agen.",
  "error.import.tooManyChannels": "Ekspor berisi lebih dari {limit} saluran.",
  "error.import.channelSkipped": "{name}: saluran dilewati karena tidak ada agennya dalam ekspor.",
  "error.import.membersLeftOut": "{name}: anggota yang tidak tercantum sebagai agen dalam ekspor ini tidak disertakan.",
  "error.import.leadNotMember": "{name}: pemimpin bukan anggota sehingga saluran tidak memiliki pemimpin.",
  "error.import.routineLimit": "{name}: hanya {limit} rutinitas pertama yang diimpor.",
  "error.import.routineInvalid":
    "{name}: rutinitas “{routine}” dilewati karena nama, teks, atau jadwalnya tidak valid.",
  "error.import.memoriesSkipped": {
    other: "{name}: {count} memori dilewati karena kosong atau lebih panjang dari {limit} karakter.",
  },
  "error.import.memoryLimit": "{name}: hanya {limit} memori pertama yang diimpor.",
  "error.import.memoryInclusionReset":
    "{name}: OpenBot tidak dapat memulihkan memori mana yang digunakan di setiap obrolan, jadi OpenBot memilihnya lagi.",
  "error.import.manifestMissing": "Ekspor harus memuat {manifest}.",
  "error.import.skillFolderMissing": "{name}: tidak ada SKILL.md di folder keahlian {skill}.",
  "error.import.avatarSkipped":
    "{name}: avatar dilewati karena bukan gambar PNG, JPEG, atau WebP berukuran kurang dari 512 KB.",
  "error.import.exportClosed": "Ekspor sudah tidak terbuka. Pilih lagi.",
  "error.import.agentNotInExport": "Agen yang dipilih tidak ada dalam ekspor.",
  "error.import.channelNotInExport": "Saluran yang dipilih tidak ada dalam ekspor.",
  "error.import.serverAgentLimit": "Satu server dapat memiliki maksimal {limit} agen.",
  "error.import.exportChanged": "Ekspor berubah setelah diperiksa. Pilih lagi.",
  "error.import.noMembersImported": "Tidak ada agennya yang diimpor.",
  "error.import.leadNotImported": "{name}: pemimpin tidak diimpor sehingga saluran tidak memiliki pemimpin.",
  "error.import.routineSkipped": "{name}: rutinitas “{routine}” dilewati. {reason}",
  "error.import.fileRenamed": "{name}: {file} sudah ada sehingga salinan ini disimpan sebagai {saved}.",
  "error.import.fileSkipped": "{name}: file {file} dilewati. {reason}",
  "error.import.chooseZip": "Pilih file .zip.",
  "error.import.unsafeFile": "Ekspor berisi file yang tidak aman: {name}",
  "error.import.tooManyFiles": "Ekspor harus berisi maksimal {limit} file.",
  "error.import.diskSpace":
    "{name}: file memerlukan ruang disk kosong sebesar {size} GB, sedangkan yang tersedia {free} GB. Kosongkan ruang, lalu impor agen lagi.",
  "error.import.remoteExpandedTooLarge":
    "Setelah diekstrak, ukuran ekspor harus kurang dari 500 MB dan jumlah file kurang dari {limit}.",
  "error.import.zipInvalid":
    "File yang dipilih bukan .zip yang valid. Jika Grok Bot masih menyimpannya, tunggu lalu pilih lagi.",
  "error.import.entryDamaged": "File dalam ekspor rusak.",
  "error.import.foldersSkipped": {
    other: "Sebanyak {count} file di folder .git dan node_modules tidak disertakan. Alat dapat membuatnya kembali.",
  },
  "error.import.fullPathsSkipped": {
    other: "Sebanyak {count} file tidak disertakan karena namanya berupa path lengkap komputer.",
  },
  "error.import.fullPathSkillsSkipped": {
    other: "{name}: {count} keahlian tidak disertakan karena nama foldernya berupa path lengkap komputer.",
  },
  "error.import.onlyFullPaths":
    "Semua nama file dalam ekspor berupa path lengkap komputer sehingga tidak ada yang dapat diimpor. Buat ekspor lagi dengan agen ekspor OpenBot.",
  "error.import.transferChannelThreadsLeftOut": "Utas {name} tidak dipindahkan, hanya obrolan utamanya.",
  "error.import.transferFoldersLeftOut":
    "Folder seperti node_modules, .venv, dan .git tidak disertakan dalam file ruang kerja.",
  "error.import.empty": "Ekspor kosong.",
  "error.import.remoteZipTooLarge":
    "Untuk mengimpor ke server yang Anda ikuti, gunakan file ekspor .zip berukuran kurang dari 100 MB.",
  "error.import.hostBusy": "Server sedang membaca ekspor lain. Coba lagi dalam beberapa menit.",
  "error.import.uploadDiskSpace":
    "Ekspor memerlukan ruang disk kosong sebesar {size} GB di server, sedangkan yang tersedia {free} GB. Kosongkan ruang di server, lalu pilih ekspor lagi.",
  "error.import.remoteZipTooLargeOldHost":
    "Server ini menerima ekspor hingga 100 MB. Perbarui OpenBot di server untuk mengimpor ekspor yang lebih besar.",
  "error.import.skillKept":
    "{name}: server sudah memiliki keahlian “{skill}” sehingga agen menggunakan keahlian itu. Minta admin memperbaruinya.",
  "error.import.skillRenamed":
    "{name}: nama keahlian “{skill}” terlalu mirip dengan nama keahlian lain sehingga disimpan sebagai “{renamed}”.",
  "error.import.hermesNoProfiles":
    "Folder ini tidak memiliki profil Hermes. Pilih folder Hermes yang berisi config.yaml atau SOUL.md.",
  "error.import.hermesClosed": "Profil Hermes sudah tidak terbuka. Baca lagi.",
  "error.import.hermesProfileMissing": "Profil Hermes yang dipilih belum dibaca.",
  "error.import.hermesSoulLong":
    "{name}: panjang SOUL.md melebihi {limit} karakter sehingga instruksi hanya memuat bagian awalnya. File lengkap ada di imported/hermes/SOUL.md.",
  "error.import.hermesSkillSkipped": "{name}: keahlian “{skill}” dilewati. {reason}",
  "error.import.hermesSkillCodeAdded":
    "Ada kode yang belum ada saat profil dibaca. Baca ulang profil untuk mengizinkannya.",
  "error.import.hermesLinkNotSaved":
    "{name}: OpenBot gagal mencatat agen yang berasal dari profil ini sehingga impor berikutnya akan menambahkannya sebagai agen baru.",
  "error.import.transferRemoteTooLarge":
    "Ukuran file transfer untuk server yang Anda ikuti harus kurang dari 100 MB. Nonaktifkan file ruang kerja atau kurangi jumlah agen yang diekspor.",
  "error.import.transferNotFile": "File ini bukan file transfer OpenBot.",
  "error.import.transferNewer": "File ini dibuat oleh versi OpenBot yang lebih baru. Perbarui OpenBot dan coba lagi.",
  "error.import.transferEmpty": "File tidak berisi agen maupun pengaturan.",
  "error.import.transferTooLarge":
    "Ukuran file transfer harus kurang dari 2 GB dan isinya kurang dari 50.000 file. Nonaktifkan file ruang kerja atau kurangi jumlah agen yang diekspor.",
  "error.import.transferOverLimit":
    "Ukuran file transfer harus kurang dari 64 GB dan isinya kurang dari 500.000 file. Nonaktifkan file ruang kerja atau kurangi jumlah agen yang diekspor.",
  "error.import.transferHostUpdate":
    "Server ini menerima file transfer berukuran kurang dari 2 GB dengan isi kurang dari 50.000 file. Perbarui server untuk mengirim file yang lebih besar.",
  "error.import.transferAgentInvalid": "Agen nomor {number} dalam file tidak valid sehingga dilewati.",
  "error.import.transferSettingsInvalid": "Pengaturan aplikasi dalam file tidak valid sehingga tidak diimpor.",
  "error.import.transferModelMissing":
    "{name}: model “{model}” belum tersedia di sini sehingga agen menggunakan model bawaan. Pilih model itu lagi saat penyedianya siap.",
  "error.import.transferModelWaits":
    "{name}: agen tetap memakai model “{model}”. Hubungkan {provider} untuk menggunakan agen.",
  "error.import.transferAgentSettingSkipped": "{name}: salah satu pengaturan agen tidak diterapkan. {reason}",
  "error.import.transferChannelInstructionsCut":
    "{name}: hanya {limit} karakter pertama instruksi saluran yang ada dalam file karena saluran baru dapat memuat {limit} karakter.",
  "error.import.transferSettingSkipped": "{name} tidak diimpor. {reason}",
  "error.import.transferRoutineModelMissing":
    "{name}: model “{model}” untuk rutinitas “{routine}” belum tersedia di sini, jadi rutinitas memakai model agen.",
  "error.import.transferRunsSkipped": "{name}: riwayat pelaksanaan rutinitas “{routine}” tidak diimpor.",
  "error.import.transferSharedSkillsSkipped": "Keahlian bersama gagal dibaca sehingga tidak disertakan dalam file.",
  "error.import.transferThreadModelMissing":
    "{name}: model “{model}” untuk utas “{thread}” belum tersedia di sini, jadi utas memakai model agen.",
  "error.import.transferSharedSkillsNotAdded": "Gagal menambahkan keahlian bersama dalam file ke server ini.",
  "error.import.transferMemberPreferencesSkipped": { other: "Gagal menyimpan pilihan {count} anggota." },
  "error.import.transferSharedSkillExists":
    "Server ini sudah memiliki keahlian bersama dengan nama yang sama tetapi file berbeda.",
  "error.import.transferServerPreferencesUnsaved": {
    other: "{count} preferensi server dari file tidak dapat disimpan di server ini.",
  },
  "error.import.transferServerPreferencesSkipped": {
    other: "Sebanyak {count} preferensi server dalam file tidak valid di sini sehingga tidak diimpor.",
  },
  "error.import.transferRoutineFlowSkipped": "Satu alur rutinitas tidak disertakan dalam impor. {reason}",
  "error.import.transferCustomAgentCommand":
    "{name}: agen khusus tidak diimpor karena menjalankan perintah. Periksa perintah “{command}” dan tambahkan kembali agen di Pengaturan.",
  "error.import.transferOlderSkillLimit":
    "Versi OpenBot yang lebih lama hanya mengimpor {limit} keahlian pertama dari setiap agen.",
  "error.import.transferSkillLimit":
    "{name}: hanya {limit} keahlian pertama dari {total} keahlian yang disertakan dalam file karena satu agen dapat memiliki {limit} keahlian.",
  "error.import.transferFilesGone": {
    other: "Sebanyak {count} file dihapus selama ekspor sehingga tidak disertakan dalam file hasil ekspor.",
  },
  "error.import.transferFileBusy":
    "Program lain sedang menggunakan “{item}”, sehingga ekspor tidak dapat membacanya. Tutup program tersebut, lalu coba lagi.",
  "error.import.transferFileNoAccess":
    "OpenBot tidak memiliki izin untuk membaca “{item}”. Ubah izinnya, lalu coba lagi.",
  "error.import.transferFilePathLong":
    "Jalur “{item}” terlalu panjang, sehingga ekspor tidak dapat membacanya. Pindahkan atau ganti namanya agar jalurnya lebih pendek, lalu coba lagi.",
  "error.import.transferFileUnreadable":
    "Ekspor tidak dapat membaca “{item}”. Tutup program yang menggunakannya, atau pindahkan dari folder ini, lalu coba lagi.",
  "error.import.transferProviderKey": "{name}: masukkan kembali kunci API di Pengaturan.",
  "error.import.transferAgentEnv": "{name}: masukkan kembali nilai {names} di Pengaturan.",
  "error.import.transferMcpValues":
    "{name}: server MCP ditambahkan dalam keadaan nonaktif. Periksa perintahnya, masukkan kembali nilai dan alamat lengkapnya, lalu aktifkan di Marketplace > Aplikasi.",
  "error.import.transferMcpSignIn":
    "{name}: aplikasi ditambahkan dalam keadaan nonaktif. Hubungkan kembali dan aktifkan di Marketplace > Aplikasi.",
  "error.import.transferValuesCleared":
    "{name}: nilai yang mungkin berisi rahasia telah dihapus dari argumen atau alamat. Masukkan kembali di Pengaturan.",
  "error.import.transferSharedKept": {
    other: "Sebanyak {count} file di folder Bersama sudah ada di sini sehingga tetap dipertahankan.",
  },
  "error.import.transferPartSkipped":
    "Beberapa bagian file gagal diimpor. Bagian lainnya sudah ada di server ini. Jangan impor ulang file.",
  "error.import.transferChannelInvalid": "Saluran nomor {number} dalam file tidak valid sehingga dilewati.",
  "error.import.transferChannelLimit": "Hanya {limit} saluran pertama yang disertakan dalam file.",
  "error.import.transferWorkflowInvalid": "Salah satu alur kerja dalam file tidak valid sehingga dilewati.",
  "error.import.transferRoutineWebhook":
    "{name}: rutinitas “{routine}” memiliki alamat webhook baru. Buka rutinitas, buat rahasia baru, lalu berikan keduanya kepada pengirim.",
  "error.import.transferWorkflowWebhook":
    "{name}: alur kerja memerlukan alamat webhook baru. Buka alur kerja, buat ulang alamatnya, lalu berikan kepada pengirim.",
  "error.import.transferWorkflowConnection":
    "{name}: pilih ulang koneksi Slack, Discord, atau Telegram untuk alur kerja setelah Anda menghubungkannya di sini.",
  "error.import.transferWorkflowNewer":
    "{name}: beberapa langkah memerlukan versi OpenBot yang lebih baru. Langkah tersebut disimpan sebagai catatan terkunci.",
  "error.import.transferWorkflowNewerSettings":
    "{name}: beberapa pengaturan memerlukan versi OpenBot yang lebih baru. Buka alur kerja dan periksa langkahnya.",
  "error.import.transferWorkflowPaused": "Alur kerja yang diimpor dijeda. Periksa setiap alur kerja, lalu lanjutkan.",
  "error.import.transferHistorySkipped": "{name}: riwayat obrolan dalam file tidak valid sehingga tidak diimpor.",
  "error.import.transferChatsSkipped": { other: "{name}: {count} obrolan tidak diimpor." },
  "error.import.transferLocalScripts":
    "{name}: “Skrip lokal” sebelumnya aktif untuk agen ini. Aktifkan kembali di pengaturan agen jika Anda memercayai file ini.",
  "error.import.transferAgentNewChats":
    "{name}: “Agen memulai obrolan baru” sebelumnya aktif untuk agen ini. Aktifkan kembali di pengaturan agen jika Anda memercayai file ini.",
  "error.import.transferAlwaysAllow":
    "{name}: Anda selalu mengizinkan agen ini di komputer lain. Di sini, agen akan meminta izin terlebih dahulu hingga Anda mengizinkannya kembali.",
  "error.import.transferFolders": {
    other:
      "{name}: agen menggunakan {count} folder di luar ruang kerjanya. Tambahkan kembali di bagian Folder dalam pengaturan agen.",
  },
  "error.import.transferPartsClosed": "Transfer dengan server berhenti. Coba lagi.",
  "error.import.transferPartInvalid": "Sebagian file transfer tidak diterima dengan benar. Coba lagi.",
  "error.import.transferStalled": "Unggahan berhenti karena server tidak merespons. Periksa koneksi dan coba lagi.",
  "error.import.transferStepFailed": "Server ini tidak menyimpannya.",
  "error.import.transferNoSpace": "Ruang disk yang tersedia di server tidak cukup untuk file transfer ini.",
  "error.import.transferDiskFull":
    "Ruang disk yang tersedia di server tidak cukup untuk file transfer. Kosongkan ruang di server, lalu coba lagi.",
  "error.import.transferQuotaReached":
    "Server mencapai batas penyimpanannya, jadi tidak dapat menyimpan file transfer. Kosongkan ruang di server, lalu coba lagi.",
  "error.import.transferStillPreparing":
    "Server masih menyiapkan file. Tunggu beberapa menit, lalu coba lagi dengan pilihan yang sama.",
} as const satisfies PartialTranslation<typeof source>;
