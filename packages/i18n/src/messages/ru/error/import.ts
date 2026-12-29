import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/import";

export const messages = {
  "error.import.sessionAccount": "Проверьте аккаунт для {name}",
  "error.import.sessionEffort":
    "{name}: этот сервер не предлагает уровень усилий {effort}, поэтому используется значение по умолчанию.",
  "error.import.sessionExcluded": "Исключено личных файлов: {count}",
  "error.import.sessionFileLeftOut":
    "Оставлено на компьютере, где сохранена эта сессия, так как может содержать пароль или ключ: {name}",
  "error.import.sessionFileRefused": "Не синхронизировано, так как сессия не может содержать сжатые файлы: {name}",
  "error.import.sessionFolderLeftOut":
    "Не синхронизировано по вашему выбору на компьютере, где сохранена эта сессия: {name}",
  "error.import.sessionMoreLeftOut": "Ещё элементов оставлено на компьютере, где сохранена эта сессия: {count}",
  "error.import.sessionFilesStay":
    "Некоторых файлов не было в синхронизированных данных. OpenBot их не менял. Они по-прежнему на этом компьютере: {path}",
  "error.import.sessionFileMissing":
    "Не удаётся найти вложенный файл {name}. Удалите его из чата или восстановите файл.",
  "error.import.sessionSecretFound":
    "Этот элемент может содержать пароль или ключ, поэтому ничего не отправлено: {name}",
  "error.import.sessionOverLimit":
    "Размер сессии {size}, а лимит {limit}. Отключите синхронизацию большой папки. Самые большие: {items}",
  "error.import.sessionFoldersDamaged":
    "Не удаётся прочитать список папок, исключённых из синхронизации, поэтому ничего не отправлено. Исправьте или удалите {name} в папке данных OpenBot.",
  "error.import.sessionFoldersFailed": "Не удаётся прочитать папки этой сессии. Попробуйте ещё раз.",
  "error.import.sessionMasked":
    "Элементов со скрытым текстом в этой резервной копии: {count}. OpenBot заменил текст, похожий на пароль или ключ, на [redacted]. В копии нет исходного текста, поэтому сохраните исходное рабочее пространство, если он вам нужен.",
  "error.import.sessionMaskedBefore":
    "Эта резервная копия продолжает версию со скрытым текстом. Исходный текст есть только в рабочем пространстве, где он был написан, поэтому сохраните это пространство, если текст вам нужен.",
  "error.import.sessionConflict":
    "Возможно, локальные изменения не отправлены. Чтобы избежать конфликта, текущее рабочее пространство будет сохранено отдельно. Перед восстановлением проверьте общие настройки сервера.",
  "error.import.sessionSignIn": "Войдите снова в {name}",
  "error.import.sessionTimezoneKept":
    "Сохраняется неотправленный часовой пояс этого сервера {local} вместо {remote} из резервной копии.",
  "error.import.sessionSettingKept": "Сохраняется неотправленная настройка этого сервера: {detail}",
  "error.import.sessionSettingNotApplied":
    "Настройка применена не так, как в резервной копии, поэтому импорт не принят: {detail}",
  "error.import.sessionSettingsCopy": "Перед импортом OpenBot сохраняет копию текущих настроек этого сервера в {path}",
  "error.import.sessionIdentityKept": "Сохраняются собственные название и логотип этого сервера.",
  "error.import.sessionSetting.timezone": "Часовой пояс",
  "error.import.sessionSetting.personality": "Стиль ответов",
  "error.import.sessionSetting.sharedInstructions": "Общие инструкции",
  "error.import.sessionSetting.busyMessageMode": "Сообщения во время работы агента",
  "error.import.sessionSetting.agentDefaults": "Настройки агентов по умолчанию",
  "error.import.sessionSetting.memoryLimit": "Лимит воспоминаний",
  "error.import.sessionSetting.skillLimit": "Лимит навыков",
  "error.import.sessionSetting.memoryReview": "Проверка памяти",
  "error.import.sessionSetting.skillLearning": "Обучение навыкам",
  "error.import.sessionSetting.promptCacheTtl": "Кэш промптов",
  "error.import.sessionSetting.ownerNotificationLevel": "Уведомления владельца",
  "error.import.sessionSetting.browsingMemory": "Память о браузинге",
  "error.import.sessionSetting.claudeUserSetup": "Пользовательские настройки Claude",
  "error.import.sessionSetting.cacheExpiryCompaction": "Сжатие до истечения кэша",
  "error.import.sessionSetting.backgroundCompaction": "Фоновое сжатие",
  "error.import.sessionSetting.appStudio": "App Studio",
  "error.import.sessionSetting.promptSuggestions": "Подсказки промптов",
  "error.import.sessionSetting.mediaApprovalCredits": "Кредиты для подтверждения медиа",
  "error.import.sessionSetting.claudeCompactWindow": "Размер контекста Claude",
  "error.import.sessionSetting.contextCompactionSizes": "Размеры контекста",
  "error.import.sessionSetting.machineAlerts": "Оповещения о компьютере",
  "error.import.sessionSetting.modelVisibility": "Скрытые модели",
  "error.import.sessionSetting.turnLimits": "Ограничения работы",
  "error.import.sessionSetting.googleAppsUsage": "Лимит кредитов для приложений Google",
  "error.import.sessionSetting.memberNotifications": "Уведомления участников",
  "error.import.manifestNotJson": "{manifest} не является корректным JSON.",
  "error.import.notAgentExport": "{manifest} не является экспортом агента OpenBot.",
  "error.import.newerExportSkill":
    "Этот экспорт сделан более новой версией навыка экспорта. Обновите OpenBot и попробуйте ещё раз.",
  "error.import.noAgents": "В экспорте агентов нет.",
  "error.import.tooManyAgents": "В экспорте больше агентов, чем допустимо: {limit}.",
  "error.import.tooManyChannels": "В экспорте больше каналов, чем допустимо: {limit}.",
  "error.import.channelSkipped": "{name}: канал пропущен, потому что ни одного его агента нет в экспорте.",
  "error.import.membersLeftOut": "{name}: участники, которые не являются агентами в этом экспорте, пропущены.",
  "error.import.leadNotMember": "{name}: ведущий не входит в участники, поэтому у канала нет ведущего.",
  "error.import.routineLimit": "{name}: импортируются только первые регулярные задачи, не больше {limit}.",
  "error.import.routineInvalid":
    "{name}: регулярная задача «{routine}» пропущена, потому что её имя, текст или расписание недопустимы.",
  "error.import.memoriesSkipped": {
    other: "{name}: пропущено записей памяти: {count}, потому что они пусты или длиннее {limit} символов.",
  },
  "error.import.memoryLimit": "{name}: импортируются только первые записи памяти, не больше {limit}.",
  "error.import.memoryInclusionReset":
    "{name}: OpenBot не смог восстановить, какие воспоминания используются в каждом чате, и выбрал их заново.",
  "error.import.manifestMissing": "В экспорте должен быть {manifest}.",
  "error.import.skillFolderMissing": "{name}: в папке навыка {skill} отсутствует SKILL.md.",
  "error.import.avatarSkipped": "{name}: аватар пропущен: он должен быть PNG, JPEG или WebP не крупнее 512 КБ.",
  "error.import.exportClosed": "Этот экспорт уже закрыт. Выберите его заново.",
  "error.import.agentNotInExport": "Среди выбранного есть агент, которого нет в экспорте.",
  "error.import.channelNotInExport": "Среди выбранного есть канал, которого нет в экспорте.",
  "error.import.serverAgentLimit": "На сервере может быть не больше агентов: {limit}.",
  "error.import.exportChanged": "После проверки экспорт изменился. Выберите его заново.",
  "error.import.noMembersImported": "Ни один из его агентов не был импортирован.",
  "error.import.leadNotImported": "{name}: его ведущий не импортирован, поэтому у канала нет ведущего.",
  "error.import.routineSkipped": "{name}: пропускаем регулярную задачу «{routine}». {reason}",
  "error.import.fileRenamed": "{name}: файл {file} уже существует, поэтому эта копия сохранена как {saved}.",
  "error.import.fileSkipped": "{name}: пропущен файл {file}. {reason}",
  "error.import.chooseZip": "Выберите файл в формате .zip.",
  "error.import.unsafeFile": "Экспорт содержит небезопасный файл: {name}",
  "error.import.tooManyFiles": "В экспорте должно быть не более {limit} файлов.",
  "error.import.diskSpace":
    "{name}: файлам нужно {size} ГБ свободного места на диске, а свободно {free} ГБ. Освободите место и импортируйте агента снова.",
  "error.import.remoteExpandedTooLarge":
    "После распаковки экспорт должен занимать меньше 500 МБ и содержать не больше файлов: {limit}.",
  "error.import.zipInvalid":
    "Выбранный файл не является корректным .zip. Если Grok Bot ещё сохраняет его, подождите и выберите его снова.",
  "error.import.entryDamaged": "Файл в экспорте повреждён.",
  "error.import.foldersSkipped": {
    other: "Файлы в папках .git и node_modules не импортируются: {count}. Инструмент может создать их снова.",
  },
  "error.import.fullPathsSkipped": {
    one: "{count} файл пропущен, потому что его имя — полный путь на компьютере.",
    few: "{count} файла пропущены, потому что их имена — полные пути на компьютере.",
    many: "{count} файлов пропущены, потому что их имена — полные пути на компьютере.",
    other: "{count} файла пропущены, потому что их имена — полные пути на компьютере.",
  },
  "error.import.fullPathSkillsSkipped": {
    one: "{name}: {count} навык пропущен, потому что имя его папки — полный путь на компьютере.",
    few: "{name}: {count} навыка пропущены, потому что имена их папок — полные пути на компьютере.",
    many: "{name}: {count} навыков пропущены, потому что имена их папок — полные пути на компьютере.",
    other: "{name}: {count} навыка пропущены, потому что имена их папок — полные пути на компьютере.",
  },
  "error.import.onlyFullPaths":
    "Все имена файлов в экспорте — полные пути на компьютере, поэтому ничего нельзя импортировать. Создайте экспорт заново с помощью агента экспорта OpenBot.",
  "error.import.transferChannelThreadsLeftOut": "Ветки канала {name} не переносятся, только его основной чат.",
  "error.import.transferFoldersLeftOut":
    "Папки вроде node_modules, .venv и .git не входят в файлы рабочих пространств.",
  "error.import.empty": "Экспорт ничего не содержит.",
  "error.import.remoteZipTooLarge":
    "Чтобы импортировать на подключённый сервер, экспорт должен быть файлом .zip размером меньше 100 МБ.",
  "error.import.hostBusy": "Сервер читает другие экспорты. Повторите попытку через несколько минут.",
  "error.import.uploadDiskSpace":
    "Для экспорта нужно {size} ГБ свободного места на сервере, а свободно {free} ГБ. Освободите место на сервере и выберите экспорт снова.",
  "error.import.remoteZipTooLargeOldHost":
    "Этот сервер принимает экспорт размером до 100 МБ. Обновите OpenBot на сервере, чтобы импортировать экспорт большего размера.",
  "error.import.skillKept":
    "{name}: на сервере уже есть навык «{skill}», и агент будет использовать его. Чтобы обновить навык, обратитесь к администратору.",
  "error.import.skillRenamed":
    "{name}: имя навыка «{skill}» слишком похоже на имя другого навыка, поэтому он сохранён как «{renamed}».",
  "error.import.transferRemoteTooLarge":
    "Файл переноса для присоединённого сервера должен быть меньше 100 МБ. Выключите файлы рабочих пространств или экспортируйте меньше агентов.",
  "error.import.transferNotFile": "Это не файл переноса OpenBot.",
  "error.import.transferNewer": "Этот файл создан более новой версией OpenBot. Обновите OpenBot и повторите попытку.",
  "error.import.transferEmpty": "В файле нет ни агентов, ни настроек.",
  "error.import.transferTooLarge":
    "Файл переноса должен быть меньше 2 ГБ и содержать меньше 50 000 файлов. Выключите файлы рабочих пространств или экспортируйте меньше агентов.",
  "error.import.transferOverLimit":
    "Файл переноса должен быть меньше 64 ГБ и содержать меньше 500 000 файлов. Выключите файлы рабочих пространств или экспортируйте меньше агентов.",
  "error.import.transferHostUpdate":
    "Этот сервер принимает файлы переноса меньше 2 ГБ и с менее чем 50 000 файлов. Обновите сервер, чтобы отправить файл большего размера.",
  "error.import.transferAgentInvalid": "Агент {number} в файле некорректен, поэтому он пропущен.",
  "error.import.transferSettingsInvalid": "Настройки приложения в файле некорректны, поэтому они не импортированы.",
  "error.import.transferModelMissing":
    "{name}: модель «{model}» здесь пока недоступна, поэтому агент использует модель по умолчанию. Выберите модель снова, когда её провайдер будет готов.",
  "error.import.transferModelWaits":
    "{name}: агент сохраняет модель «{model}». Чтобы использовать агента, подключите {provider}.",
  "error.import.transferSettingSkipped": "{name}: не импортировано. {reason}",
  "error.import.transferRoutineModelMissing":
    "{name}: модель «{model}» регулярной задачи «{routine}» здесь пока недоступна, поэтому задача использует модель агента.",
  "error.import.transferRunsSkipped": "{name}: история запусков регулярной задачи «{routine}» не импортирована.",
  "error.import.transferSharedSkillsSkipped": "Не удалось прочитать общие навыки, поэтому их нет в файле.",
  "error.import.transferThreadModelMissing":
    "{name}: модель «{model}» ветки «{thread}» здесь пока недоступна, поэтому ветка использует модель агента.",
  "error.import.transferSharedSkillsNotAdded": "Не удалось добавить на этот сервер общие навыки из файла.",
  "error.import.transferMemberPreferencesSkipped": {
    one: "Не удалось сохранить выбор {count} участника.",
    few: "Не удалось сохранить выбор {count} участников.",
    many: "Не удалось сохранить выбор {count} участников.",
    other: "Не удалось сохранить выбор {count} участника.",
  },
  "error.import.transferSharedSkillExists": "На этом сервере уже есть общий навык с таким названием и другими файлами.",
  "error.import.transferServerPreferencesUnsaved": {
    one: "Не удалось сохранить на этом сервере {count} настройку сервера из файла.",
    few: "Не удалось сохранить на этом сервере {count} настройки сервера из файла.",
    many: "Не удалось сохранить на этом сервере {count} настроек сервера из файла.",
    other: "Не удалось сохранить на этом сервере {count} настройки сервера из файла.",
  },
  "error.import.transferServerPreferencesSkipped": {
    one: "{count} параметр сервера в файле здесь недопустим, поэтому он не импортируется.",
    few: "{count} параметра сервера в файле здесь недопустимы, поэтому они не импортируются.",
    many: "{count} параметров сервера в файле здесь недопустимы, поэтому они не импортируются.",
    other: "{count} параметра сервера в файле здесь недопустимы, поэтому они не импортируются.",
  },
  "error.import.transferRoutineFlowSkipped": "Схема регулярной задачи не импортирована. {reason}",
  "error.import.transferCustomAgentCommand":
    "{name}: собственные агенты не импортируются, потому что они запускают команду. Проверьте команду «{command}» и снова добавьте агента в настройках.",
  "error.import.transferOlderSkillLimit":
    "Более старая версия OpenBot импортирует только первые {limit} навыков каждого агента.",
  "error.import.transferSkillLimit":
    "{name}: в файле только первые {limit} из {total} навыков, потому что у агента может быть не больше {limit} навыков.",
  "error.import.transferFilesGone": {
    other: "Файлы ({count}) были удалены во время экспорта, поэтому их нет в файле.",
  },
  "error.import.transferFileBusy":
    "Другая программа использует «{item}», поэтому экспорт не может это прочитать. Закройте эту программу и повторите попытку.",
  "error.import.transferFileNoAccess":
    "У OpenBot нет разрешения на чтение «{item}». Измените разрешения и повторите попытку.",
  "error.import.transferFilePathLong":
    "Путь к «{item}» слишком длинный, поэтому экспорт не может это прочитать. Переместите или переименуйте этот элемент, чтобы сократить путь, и повторите попытку.",
  "error.import.transferFileUnreadable":
    "Экспорт не может прочитать «{item}». Закройте программы, которые это используют, или переместите это из папки и повторите попытку.",
  "error.import.transferProviderKey": "{name}: снова введите API-ключ в настройках.",
  "error.import.transferAgentEnv": "{name}: снова введите значения {names} в настройках.",
  "error.import.transferMcpValues":
    "{name}: сервер MCP добавлен выключенным. Проверьте его команду, снова введите значения и полный адрес и включите его в разделе Каталог, Приложения.",
  "error.import.transferMcpSignIn":
    "{name}: приложение добавлено выключенным. Подключите его снова и включите в разделе Каталог, Приложения.",
  "error.import.transferValuesCleared":
    "{name}: значения, которые могут содержать секрет, удалены из аргументов или адреса. Снова введите их в настройках.",
  "error.import.transferSharedKept": {
    other: "Файлы в общей папке ({count}) уже есть здесь, поэтому они оставлены без изменений.",
  },
  "error.import.transferPartSkipped":
    "Некоторые части файла не удалось импортировать. Остальные части уже на этом сервере, поэтому не импортируйте файл повторно.",
  "error.import.transferStalled":
    "Загрузка остановилась, потому что сервер не ответил. Проверьте подключение и повторите попытку.",
  "error.import.transferDiskFull":
    "На диске сервера недостаточно свободного места для файла переноса. Освободите место на сервере и повторите попытку.",
  "error.import.transferQuotaReached":
    "Сервер достиг лимита хранилища и не может сохранить файл переноса. Освободите место на сервере и повторите попытку.",
  "error.import.transferStillPreparing":
    "Сервер ещё готовит файл. Подождите несколько минут и повторите попытку с теми же параметрами.",
} as const satisfies PartialTranslation<typeof source>;
