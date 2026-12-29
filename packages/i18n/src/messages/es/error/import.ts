import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/import";

export const messages = {
  "error.import.sessionAccount": "Comprueba la cuenta de {name}",
  "error.import.sessionEffort":
    "{name}: este servidor no ofrece el esfuerzo de razonamiento {effort}, así que se usa el predeterminado.",
  "error.import.sessionExcluded": "Archivos privados excluidos: {count}",
  "error.import.sessionFileLeftOut":
    "Se quedó en el equipo que guardó esta sesión, porque puede contener una contraseña o una clave: {name}",
  "error.import.sessionFileRefused":
    "No se sincronizó porque una sesión no puede contener archivos comprimidos: {name}",
  "error.import.sessionFolderLeftOut":
    "No se sincronizó porque así lo elegiste en el equipo que guardó esta sesión: {name}",
  "error.import.sessionMoreLeftOut": "Más elementos que se quedaron en el equipo que guardó esta sesión: {count}",
  "error.import.sessionFilesStay":
    "Algunos archivos no estaban en los datos sincronizados. OpenBot no los ha modificado. Siguen en este equipo en {path}",
  "error.import.sessionFileMissing":
    "No se encuentra el archivo adjunto {name}. Quítalo del chat o restaura el archivo.",
  "error.import.sessionSecretFound":
    "Este elemento puede contener una contraseña o una clave, así que no se ha enviado nada: {name}",
  "error.import.sessionOverLimit":
    "La sesión ocupa {size} y el límite es {limit}. Desactiva la sincronización de una carpeta grande. Las más grandes: {items}",
  "error.import.sessionFoldersDamaged":
    "No se puede leer la lista de carpetas que no se sincronizan, así que no se ha enviado nada. Repara o elimina {name} en la carpeta de datos de OpenBot.",
  "error.import.sessionFoldersFailed": "No se pueden leer las carpetas de esta sesión. Inténtalo de nuevo.",
  "error.import.sessionMasked":
    "Elementos con texto oculto en esta copia de seguridad: {count}. OpenBot reemplazó por [redacted] el texto que parece una contraseña o una clave. La copia no tiene el texto original, así que conserva el espacio de trabajo original si lo necesitas.",
  "error.import.sessionMaskedBefore":
    "Esta copia de seguridad continúa una versión con texto oculto. El texto original solo está en el espacio de trabajo donde se escribió, así que consérvalo si lo necesitas.",
  "error.import.sessionConflict":
    "Puede que haya cambios locales sin enviar. Para evitar un conflicto, el espacio de trabajo actual se conservará por separado. Revisa los ajustes compartidos del servidor antes de restaurar.",
  "error.import.sessionSignIn": "Vuelve a iniciar sesión en {name}",
  "error.import.sessionTimezoneKept":
    "Se conserva la zona horaria sin enviar {local} de este servidor en lugar de {remote} de la copia de seguridad.",
  "error.import.sessionSettingKept": "Se conserva el ajuste sin enviar de este servidor: {detail}",
  "error.import.sessionSettingNotApplied":
    "El ajuste no se aplicó como en la copia de seguridad, así que no se acepta la importación: {detail}",
  "error.import.sessionSettingsCopy":
    "Antes de importar, OpenBot guarda una copia de los ajustes actuales de este servidor en {path}",
  "error.import.sessionIdentityKept": "Se conservan el nombre y el logotipo propios de este servidor.",
  "error.import.sessionSetting.timezone": "Zona horaria",
  "error.import.sessionSetting.personality": "Estilo de respuesta",
  "error.import.sessionSetting.sharedInstructions": "Instrucciones compartidas",
  "error.import.sessionSetting.busyMessageMode": "Mensajes mientras un agente trabaja",
  "error.import.sessionSetting.agentDefaults": "Predeterminados de agentes",
  "error.import.sessionSetting.memoryLimit": "Límite de recuerdos",
  "error.import.sessionSetting.skillLimit": "Límite de habilidades",
  "error.import.sessionSetting.memoryReview": "Revisión de recuerdos",
  "error.import.sessionSetting.skillLearning": "Aprendizaje de habilidades",
  "error.import.sessionSetting.promptCacheTtl": "Caché de prompts",
  "error.import.sessionSetting.ownerNotificationLevel": "Notificaciones del propietario",
  "error.import.sessionSetting.browsingMemory": "Memoria de navegación",
  "error.import.sessionSetting.claudeUserSetup": "Configuración de usuario de Claude",
  "error.import.sessionSetting.cacheExpiryCompaction": "Compactación antes de que caduque la caché",
  "error.import.sessionSetting.backgroundCompaction": "Compactación en segundo plano",
  "error.import.sessionSetting.appStudio": "App Studio",
  "error.import.sessionSetting.promptSuggestions": "Sugerencias de prompts",
  "error.import.sessionSetting.mediaApprovalCredits": "Créditos para aprobaciones de medios",
  "error.import.sessionSetting.claudeCompactWindow": "Tamaño del contexto de Claude",
  "error.import.sessionSetting.contextCompactionSizes": "Tamaños de contexto",
  "error.import.sessionSetting.machineAlerts": "Alertas del equipo",
  "error.import.sessionSetting.modelVisibility": "Modelos ocultos",
  "error.import.sessionSetting.turnLimits": "Límites de trabajo",
  "error.import.sessionSetting.googleAppsUsage": "Límite de créditos para las apps de Google",
  "error.import.sessionSetting.memberNotifications": "Notificaciones de miembros",
  "error.import.manifestNotJson": "{manifest} no es JSON válido.",
  "error.import.notAgentExport": "{manifest} no es una exportación de agentes de OpenBot.",
  "error.import.newerExportSkill":
    "Esta exportación se creó con una habilidad de exportación más reciente. Actualiza OpenBot e inténtalo de nuevo.",
  "error.import.noAgents": "La exportación no contiene agentes.",
  "error.import.tooManyAgents": "La exportación contiene más de {limit} agentes.",
  "error.import.tooManyChannels": "La exportación contiene más de {limit} canales.",
  "error.import.channelSkipped": "{name}: se omite el canal porque ninguno de sus agentes está en la exportación.",
  "error.import.membersLeftOut": "{name}: se excluyen los miembros que no son agentes de esta exportación.",
  "error.import.leadNotMember": "{name}: el coordinador no es miembro, por lo que el canal queda sin coordinador.",
  "error.import.routineLimit": "{name}: solo se importan las primeras {limit} rutinas.",
  "error.import.routineInvalid":
    "{name}: se omite la rutina «{routine}» porque su nombre, texto o programación no es válido.",
  "error.import.memoriesSkipped": {
    one: "{name}: se omite {count} recuerdo porque está vacío o supera los {limit} caracteres.",
    other: "{name}: se omiten {count} recuerdos porque están vacíos o superan los {limit} caracteres.",
  },
  "error.import.memoryLimit": "{name}: solo se importan los primeros {limit} recuerdos.",
  "error.import.memoryInclusionReset":
    "{name}: OpenBot no pudo restaurar qué recuerdos se usan en cada chat, así que los eligió de nuevo.",
  "error.import.manifestMissing": "La exportación debe contener {manifest}.",
  "error.import.skillFolderMissing": "{name}: la carpeta de habilidades {skill} no tiene SKILL.md.",
  "error.import.avatarSkipped": "{name}: se omite el avatar porque no es un PNG, JPEG o WebP de menos de 512 KB.",
  "error.import.exportClosed": "La exportación ya no está abierta. Selecciónala de nuevo.",
  "error.import.agentNotInExport": "La selección incluye un agente que no está en la exportación.",
  "error.import.channelNotInExport": "La selección incluye un canal que no está en la exportación.",
  "error.import.serverAgentLimit": "Un servidor puede tener un máximo de {limit} agentes.",
  "error.import.exportChanged": "La exportación cambió después de comprobarla. Selecciónala de nuevo.",
  "error.import.noMembersImported": "No se importó ninguno de sus agentes.",
  "error.import.leadNotImported": "{name}: no se importó su coordinador, por lo que queda sin coordinador.",
  "error.import.routineSkipped": "{name}: se omite la rutina «{routine}». {reason}",
  "error.import.fileRenamed": "{name}: {file} ya existe, por lo que esta copia se guarda como {saved}.",
  "error.import.fileSkipped": "{name}: se omite el archivo {file}. {reason}",
  "error.import.chooseZip": "Elige un archivo .zip.",
  "error.import.unsafeFile": "La exportación contiene un archivo no seguro: {name}",
  "error.import.tooManyFiles": "La exportación debe tener {limit} archivos o menos.",
  "error.import.diskSpace":
    "{name}: sus archivos necesitan {size} GB de espacio libre en disco y hay {free} GB libres. Libera espacio y vuelve a importar el agente.",
  "error.import.remoteExpandedTooLarge":
    "La exportación descomprimida debe ocupar menos de 500 MB y contener menos de {limit} archivos.",
  "error.import.zipInvalid":
    "El archivo seleccionado no es un .zip válido. Si Grok Bot aún lo está guardando, espera y selecciónalo de nuevo.",
  "error.import.entryDamaged": "El archivo está dañado en la exportación.",
  "error.import.foldersSkipped": {
    one: "Se omite {count} archivo de las carpetas .git y node_modules. Una herramienta puede volver a crearlo.",
    other: "Se omiten {count} archivos de las carpetas .git y node_modules. Una herramienta puede volver a crearlos.",
  },
  "error.import.fullPathsSkipped": {
    one: "Se omite {count} archivo porque su nombre es una ruta completa del equipo.",
    other: "Se omiten {count} archivos porque sus nombres son rutas completas del equipo.",
  },
  "error.import.fullPathSkillsSkipped": {
    one: "{name}: se omite {count} habilidad porque el nombre de su carpeta es una ruta completa del equipo.",
    other: "{name}: se omiten {count} habilidades porque los nombres de sus carpetas son rutas completas del equipo.",
  },
  "error.import.onlyFullPaths":
    "Todos los nombres de archivo de la exportación son rutas completas del equipo, así que no se puede importar nada. Vuelve a hacer la exportación con el agente de exportación de OpenBot.",
  "error.import.transferChannelThreadsLeftOut": "Los hilos de {name} no se transfieren; solo su chat principal.",
  "error.import.transferFoldersLeftOut":
    "Se omiten carpetas como node_modules, .venv y .git de los archivos del espacio de trabajo.",
  "error.import.empty": "La exportación está vacía.",
  "error.import.remoteZipTooLarge":
    "Para importar a un servidor al que te has unido, la exportación debe ser un archivo .zip de menos de 100 MB.",
  "error.import.hostBusy": "El servidor está leyendo otras exportaciones. Inténtalo de nuevo en unos minutos.",
  "error.import.uploadDiskSpace":
    "La exportación necesita {size} GB de espacio libre en el servidor, y hay {free} GB libres. Libera espacio en el servidor y vuelve a elegir la exportación.",
  "error.import.remoteZipTooLargeOldHost":
    "Este servidor acepta una exportación de hasta 100 MB. Actualiza OpenBot en el servidor para importar una exportación más grande.",
  "error.import.skillKept":
    "{name}: el servidor ya tiene la habilidad «{skill}», por lo que el agente usa esa habilidad. Pide a un administrador que la actualice.",
  "error.import.skillRenamed":
    "{name}: el nombre de la habilidad «{skill}» se parece demasiado al de otra habilidad, por lo que se guarda como «{renamed}».",
  "error.import.transferRemoteTooLarge":
    "Un archivo de transferencia para un servidor al que te uniste debe ocupar menos de 100 MB. Desactiva los archivos del espacio de trabajo o exporta menos agentes.",
  "error.import.transferNotFile": "Este archivo no es un archivo de transferencia de OpenBot.",
  "error.import.transferNewer":
    "Una versión más reciente de OpenBot creó este archivo. Actualiza OpenBot y vuelve a intentarlo.",
  "error.import.transferEmpty": "El archivo no contiene agentes ni ajustes.",
  "error.import.transferTooLarge":
    "Un archivo de transferencia debe ocupar menos de 2 GB y tener menos de 50.000 archivos. Desactiva los archivos del espacio de trabajo o exporta menos agentes.",
  "error.import.transferOverLimit":
    "Un archivo de transferencia debe ocupar menos de 64 GB y tener menos de 500.000 archivos. Desactiva los archivos del espacio de trabajo o exporta menos agentes.",
  "error.import.transferHostUpdate":
    "Este servidor acepta archivos de transferencia de menos de 2 GB y 50.000 archivos. Actualiza el servidor para enviar un archivo más grande.",
  "error.import.transferAgentInvalid": "El agente {number} del archivo no es válido, así que se omite.",
  "error.import.transferSettingsInvalid": "Los ajustes de la app del archivo no son válidos, así que no se importan.",
  "error.import.transferModelMissing":
    "{name}: el modelo «{model}» aún no está disponible aquí, así que el agente usa el modelo predeterminado. Vuelve a elegir el modelo cuando su proveedor esté listo.",
  "error.import.transferModelWaits":
    "{name}: el agente conserva el modelo «{model}». Conecta {provider} para usar el agente.",
  "error.import.transferSettingSkipped": "{name} no se importa. {reason}",
  "error.import.transferRoutineModelMissing":
    "{name}: el modelo «{model}» de la rutina «{routine}» aún no está disponible aquí, así que la rutina usa el modelo del agente.",
  "error.import.transferRunsSkipped": "{name}: no se importa el historial de ejecuciones de la rutina «{routine}».",
  "error.import.transferSharedSkillsSkipped":
    "No se pudieron leer las habilidades compartidas, así que no están en el archivo.",
  "error.import.transferThreadModelMissing":
    "{name}: el modelo «{model}» del hilo «{thread}» aún no está disponible aquí, así que el hilo usa el modelo del agente.",
  "error.import.transferSharedSkillsNotAdded":
    "No se pudieron añadir a este servidor las habilidades compartidas del archivo.",
  "error.import.transferMemberPreferencesSkipped": {
    one: "No se pudieron guardar las opciones de {count} miembro.",
    other: "No se pudieron guardar las opciones de {count} miembros.",
  },
  "error.import.transferSharedSkillExists":
    "Ya hay en este servidor una habilidad compartida con este nombre y otros archivos.",
  "error.import.transferServerPreferencesUnsaved": {
    one: "No se pudo guardar en este servidor {count} preferencia del servidor del archivo.",
    other: "No se pudieron guardar en este servidor {count} preferencias del servidor del archivo.",
  },
  "error.import.transferServerPreferencesSkipped": {
    one: "{count} preferencia del servidor del archivo no es válida aquí, así que no se importa.",
    other: "{count} preferencias del servidor del archivo no son válidas aquí, así que no se importan.",
  },
  "error.import.transferRoutineFlowSkipped": "La importación omitió un flujo de rutina. {reason}",
  "error.import.transferCustomAgentCommand":
    "{name}: los agentes personalizados no se importan porque ejecutan un comando. Revisa el comando «{command}» y vuelve a añadir el agente en Ajustes.",
  "error.import.transferOlderSkillLimit":
    "Una versión anterior de OpenBot importa solo las primeras {limit} habilidades de cada agente.",
  "error.import.transferSkillLimit":
    "{name}: solo las primeras {limit} de sus {total} habilidades están en el archivo, porque un agente puede tener {limit} habilidades.",
  "error.import.transferFilesGone": {
    one: "{count} archivo se eliminó mientras se ejecutaba la exportación, así que no está en el archivo.",
    other: "{count} archivos se eliminaron mientras se ejecutaba la exportación, así que no están en el archivo.",
  },
  "error.import.transferFileBusy":
    "Otro programa está usando «{item}», así que la exportación no puede leerlo. Cierra ese programa y vuelve a intentarlo.",
  "error.import.transferFileNoAccess":
    "OpenBot no tiene permiso para leer «{item}». Cambia los permisos y vuelve a intentarlo.",
  "error.import.transferFilePathLong":
    "La ruta de «{item}» es demasiado larga, así que la exportación no puede leerlo. Muévelo o cámbiale el nombre para acortar la ruta y vuelve a intentarlo.",
  "error.import.transferFileUnreadable":
    "La exportación no puede leer «{item}». Cierra los programas que lo usan o sácalo de esta carpeta y vuelve a intentarlo.",
  "error.import.transferProviderKey": "{name}: vuelve a introducir su clave de API en Ajustes.",
  "error.import.transferAgentEnv": "{name}: vuelve a introducir los valores de {names} en Ajustes.",
  "error.import.transferMcpValues":
    "{name}: el servidor MCP se añade desactivado. Revisa su comando, vuelve a introducir sus valores y su dirección completa, y actívalo en Marketplace, Apps.",
  "error.import.transferMcpSignIn":
    "{name}: la app se añade desactivada. Vuelve a conectarla y actívala en Marketplace, Apps.",
  "error.import.transferValuesCleared":
    "{name}: se quitaron de sus argumentos o de su dirección los valores que pueden contener un secreto. Vuelve a introducirlos en Ajustes.",
  "error.import.transferSharedKept": {
    one: "{count} archivo de la carpeta compartida ya está aquí, así que se conserva tal como está.",
    other: "{count} archivos de la carpeta compartida ya están aquí, así que se conservan tal como están.",
  },
  "error.import.transferPartSkipped":
    "Algunas partes del archivo no se pudieron importar. Las demás partes están en este servidor, así que no vuelvas a importar el archivo.",
  "error.import.transferStalled":
    "La subida se detuvo porque el servidor no respondió. Revisa la conexión e inténtalo de nuevo.",
  "error.import.transferDiskFull":
    "No hay suficiente espacio libre en el disco del servidor para el archivo de transferencia. Libera espacio en el servidor e inténtalo de nuevo.",
  "error.import.transferQuotaReached":
    "El servidor alcanzó su límite de almacenamiento y no puede guardar el archivo de transferencia. Libera espacio en el servidor e inténtalo de nuevo.",
  "error.import.transferStillPreparing":
    "El servidor todavía está preparando el archivo. Espera unos minutos e inténtalo de nuevo con las mismas opciones.",
} as const satisfies PartialTranslation<typeof source>;
