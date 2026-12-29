import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/import";

export const messages = {
  "error.import.sessionAccount": "{name} のアカウントを確認してください",
  "error.import.sessionEffort": "{name}: このサーバーは推論の強さ {effort} に対応していないため、既定値を使用します。",
  "error.import.sessionExcluded": "除外された非公開ファイル: {count}",
  "error.import.sessionFileLeftOut":
    "パスワードやキーが含まれる可能性があるため、このセッションを保存したコンピューターに残されました: {name}",
  "error.import.sessionFileRefused": "セッションには圧縮ファイルを含められないため、同期されませんでした: {name}",
  "error.import.sessionFolderLeftOut":
    "このセッションを保存したコンピューターでの選択により、同期されませんでした: {name}",
  "error.import.sessionMoreLeftOut": "このセッションを保存したコンピューターに残されたその他の項目: {count}",
  "error.import.sessionFilesStay":
    "一部のファイルは同期データに含まれていませんでした。OpenBot はそれらを変更していません。ファイルはこのコンピューターの {path} に残っています",
  "error.import.sessionFileMissing":
    "添付ファイル {name} が見つかりません。チャットから削除するか、ファイルを復元してください。",
  "error.import.sessionSecretFound":
    "この項目にはパスワードやキーが含まれる可能性があるため、何も送信されませんでした: {name}",
  "error.import.sessionOverLimit":
    "セッションは {size} で、上限は {limit} です。大きいフォルダーの同期をオフにしてください。サイズの大きいもの: {items}",
  "error.import.sessionFoldersDamaged":
    "同期しないフォルダーの一覧を読み込めないため、何も送信されませんでした。OpenBot のデータフォルダーにある {name} を修復するか削除してください。",
  "error.import.sessionFoldersFailed": "このセッションのフォルダーを読み込めません。もう一度お試しください。",
  "error.import.sessionMasked":
    "このバックアップで内容が伏せられた項目: {count}。OpenBot はパスワードやキーと思われる文字列を [redacted] に置き換えました。バックアップに元の文字列は含まれないため、必要な場合は元のワークスペースを保管してください。",
  "error.import.sessionMaskedBefore":
    "このバックアップは、内容が伏せられたバージョンを引き継いでいます。元の文字列は、それが書かれたワークスペースにしかないため、必要な場合はそのワークスペースを保管してください。",
  "error.import.sessionConflict":
    "ローカルの変更が未送信の可能性があります。競合を避けるため、現在のワークスペースは別に保持されます。復元する前に共有サーバー設定を確認してください。",
  "error.import.sessionSignIn": "{name} に再度サインインしてください",
  "error.import.sessionTimezoneKept":
    "バックアップの {remote} ではなく、このサーバーの未送信のタイムゾーン {local} を維持します。",
  "error.import.sessionSettingKept": "このサーバーの未送信の設定を維持します: {detail}",
  "error.import.sessionSettingNotApplied":
    "設定がバックアップどおりに適用されなかったため、インポートは受け付けられません: {detail}",
  "error.import.sessionSettingsCopy":
    "インポートの前に、OpenBot はこのサーバーの現在の設定のコピーを {path} に保存します",
  "error.import.sessionIdentityKept": "このサーバー独自の名前とロゴを維持します。",
  "error.import.sessionSetting.timezone": "タイムゾーン",
  "error.import.sessionSetting.personality": "応答スタイル",
  "error.import.sessionSetting.sharedInstructions": "共有の指示",
  "error.import.sessionSetting.busyMessageMode": "エージェントの作業中のメッセージ",
  "error.import.sessionSetting.agentDefaults": "エージェントのデフォルト",
  "error.import.sessionSetting.memoryLimit": "メモリー上限",
  "error.import.sessionSetting.skillLimit": "スキル数の上限",
  "error.import.sessionSetting.memoryReview": "メモリーの見直し",
  "error.import.sessionSetting.skillLearning": "スキル学習",
  "error.import.sessionSetting.promptCacheTtl": "プロンプトキャッシュ",
  "error.import.sessionSetting.ownerNotificationLevel": "オーナーへの通知",
  "error.import.sessionSetting.browsingMemory": "閲覧のメモリー",
  "error.import.sessionSetting.claudeUserSetup": "Claude のユーザー設定",
  "error.import.sessionSetting.cacheExpiryCompaction": "キャッシュの期限切れ前の圧縮",
  "error.import.sessionSetting.backgroundCompaction": "バックグラウンド圧縮",
  "error.import.sessionSetting.appStudio": "App Studio",
  "error.import.sessionSetting.promptSuggestions": "次のメッセージの提案",
  "error.import.sessionSetting.mediaApprovalCredits": "メディア承認のクレジット",
  "error.import.sessionSetting.claudeCompactWindow": "Claude のコンテキストサイズ",
  "error.import.sessionSetting.contextCompactionSizes": "コンテキストサイズ",
  "error.import.sessionSetting.machineAlerts": "コンピューターのアラート",
  "error.import.sessionSetting.modelVisibility": "非表示のモデル",
  "error.import.sessionSetting.turnLimits": "作業の上限",
  "error.import.sessionSetting.googleAppsUsage": "Google アプリのクレジット上限",
  "error.import.sessionSetting.memberNotifications": "メンバーへの通知",
  "error.import.manifestNotJson": "{manifest} は有効な JSON ではありません。",
  "error.import.notAgentExport": "{manifest} は OpenBot のエージェントのエクスポートではありません。",
  "error.import.newerExportSkill":
    "このエクスポートは、より新しいエクスポート用スキルで作成されました。OpenBot をアップデートしてから、もう一度お試しください。",
  "error.import.noAgents": "エクスポートにエージェントが含まれていません。",
  "error.import.tooManyAgents": "エクスポートに含まれるエージェントが {limit} 個を超えています。",
  "error.import.tooManyChannels": "エクスポートに含まれるチャンネルが {limit} 個を超えています。",
  "error.import.channelSkipped":
    "{name}: このチャンネルのエージェントがエクスポートに含まれていないため、チャンネルをスキップします。",
  "error.import.membersLeftOut": "{name}: このエクスポートのエージェントではないメンバーは除外します。",
  "error.import.leadNotMember": "{name}: リーダーがメンバーではないため、このチャンネルにはリーダーがいません。",
  "error.import.routineLimit": "{name}: 最初の {limit} 個のルーティンのみをインポートします。",
  "error.import.routineInvalid":
    "{name}: 名前、テキスト、またはスケジュールが無効なため、ルーティン「{routine}」をスキップします。",
  "error.import.memoriesSkipped": {
    other: "{name}: 空であるか {limit} 文字を超えるため、{count} 件のメモリーをスキップします。",
  },
  "error.import.memoryLimit": "{name}: 最初の {limit} 件のメモリーのみをインポートします。",
  "error.import.memoryInclusionReset":
    "{name}: すべてのチャットで使うメモリーを復元できなかったため、OpenBot が選び直しました。",
  "error.import.manifestMissing": "エクスポートには {manifest} が必要です。",
  "error.import.skillFolderMissing": "{name}: スキルフォルダー {skill} に SKILL.md がありません。",
  "error.import.avatarSkipped": "{name}: 512 KB 未満の PNG、JPEG、WebP ではないため、アバターをスキップします。",
  "error.import.exportClosed": "エクスポートはもう開かれていません。もう一度選択してください。",
  "error.import.agentNotInExport": "選択に、エクスポートに含まれていないエージェントがあります。",
  "error.import.channelNotInExport": "選択に、エクスポートに含まれていないチャンネルがあります。",
  "error.import.serverAgentLimit": "サーバーに追加できるエージェントは {limit} 個までです。",
  "error.import.exportChanged": "確認後にエクスポートが変更されました。もう一度選択してください。",
  "error.import.noMembersImported": "このチャンネルのエージェントは 1 つもインポートされませんでした。",
  "error.import.leadNotImported": "{name}: リーダーがインポートされなかったため、リーダーがいません。",
  "error.import.routineSkipped": "{name}: ルーティン「{routine}」をスキップします。{reason}",
  "error.import.fileRenamed": "{name}: {file} はすでに存在するため、このコピーを {saved} として保存します。",
  "error.import.fileSkipped": "{name}: ファイル {file} をスキップします。{reason}",
  "error.import.chooseZip": ".zip ファイルを選択してください。",
  "error.import.unsafeFile": "エクスポートに安全でないファイルが含まれています: {name}",
  "error.import.tooManyFiles": "エクスポートのファイル数は {limit} 以下である必要があります。",
  "error.import.diskSpace":
    "{name}: ファイルには {size} GB の空きディスク容量が必要ですが、空きは {free} GB です。空き容量を確保してから、エージェントをもう一度インポートしてください。",
  "error.import.remoteExpandedTooLarge":
    "エクスポートは展開後に 500 MB 未満かつ {limit} ファイル未満である必要があります。",
  "error.import.zipInvalid":
    "選択したファイルは有効な .zip ではありません。Grok Bot がまだ保存中の場合は、待ってからもう一度選択してください。",
  "error.import.entryDamaged": "エクスポート内のファイルが破損しています。",
  "error.import.foldersSkipped": {
    other: ".git と node_modules フォルダー内の {count} 個のファイルは除外されます。ツールで再作成できます。",
  },
  "error.import.fullPathsSkipped": {
    other: "名前がコンピューターの完全なパスのため、{count} 個のファイルを除外しました。",
  },
  "error.import.fullPathSkillsSkipped": {
    other: "{name}：フォルダー名がコンピューターの完全なパスのため、{count} 個のスキルを除外しました。",
  },
  "error.import.onlyFullPaths":
    "エクスポート内のすべてのファイル名がコンピューターの完全なパスのため、何もインポートできません。OpenBot のエクスポートエージェントでもう一度エクスポートしてください。",
  "error.import.transferChannelThreadsLeftOut": "{name} のスレッドは移行されません。メインチャットだけが移行されます。",
  "error.import.transferFoldersLeftOut":
    "node_modules、.venv、.git などのフォルダーはワークスペースのファイルから除外されます。",
  "error.import.empty": "エクスポートが空です。",
  "error.import.remoteZipTooLarge":
    "参加しているサーバーにインポートするには、エクスポートは 100 MB 未満の .zip である必要があります。",
  "error.import.hostBusy": "サーバーは他のエクスポートを読み込み中です。数分後にもう一度お試しください。",
  "error.import.uploadDiskSpace":
    "このエクスポートにはサーバーに {size} GB の空き容量が必要ですが、空きは {free} GB です。サーバーの空き容量を増やしてから、もう一度エクスポートを選んでください。",
  "error.import.remoteZipTooLargeOldHost":
    "このサーバーが受け付けるエクスポートは 100 MB までです。より大きなエクスポートをインポートするには、サーバーの OpenBot をアップデートしてください。",
  "error.import.skillKept":
    "{name}: サーバーにはすでにスキル「{skill}」があるため、エージェントはそのスキルを使います。更新は管理者に依頼してください。",
  "error.import.skillRenamed":
    "{name}: スキル「{skill}」の名前は別のスキルの名前に似すぎているため、「{renamed}」として保存されます。",
  "error.import.transferRemoteTooLarge":
    "参加しているサーバーの移行ファイルは 100 MB 未満である必要があります。ワークスペースのファイルをオフにするか、エクスポートするエージェントを減らしてください。",
  "error.import.transferNotFile": "このファイルは OpenBot の移行ファイルではありません。",
  "error.import.transferNewer":
    "このファイルは新しいバージョンの OpenBot で作成されました。OpenBot をアップデートしてから、もう一度お試しください。",
  "error.import.transferEmpty": "このファイルにはエージェントも設定も含まれていません。",
  "error.import.transferTooLarge":
    "移行ファイルは 2 GB 未満、かつ 50,000 ファイル未満である必要があります。ワークスペースのファイルをオフにするか、エクスポートするエージェントを減らしてください。",
  "error.import.transferOverLimit":
    "移行ファイルは 64 GB 未満、かつ 500,000 ファイル未満である必要があります。ワークスペースのファイルをオフにするか、エクスポートするエージェントを減らしてください。",
  "error.import.transferHostUpdate":
    "このサーバーが受け付ける移行ファイルは 2 GB 未満、かつ 50,000 ファイル未満です。より大きなファイルを送るには、サーバーを更新してください。",
  "error.import.transferAgentInvalid": "ファイル内のエージェント {number} は無効なため、スキップされます。",
  "error.import.transferSettingsInvalid": "ファイル内のアプリ設定は無効なため、インポートされません。",
  "error.import.transferModelMissing":
    "{name}: モデル「{model}」はまだここで利用できないため、エージェントはデフォルトのモデルを使います。プロバイダーの準備ができたら、モデルを選択し直してください。",
  "error.import.transferModelWaits":
    "{name}: エージェントのモデルは「{model}」のままです。エージェントを使うには {provider} を接続してください。",
  "error.import.transferSettingSkipped": "{name} はインポートされません。{reason}",
  "error.import.transferRoutineModelMissing":
    "{name}: ルーティン「{routine}」のモデル「{model}」はここではまだ利用できないため、エージェントのモデルを使用します。",
  "error.import.transferRunsSkipped": "{name}: ルーティン「{routine}」の実行履歴はインポートされません。",
  "error.import.transferSharedSkillsSkipped": "共有スキルを読み込めなかったため、ファイルに含まれていません。",
  "error.import.transferThreadModelMissing":
    "{name}: スレッド「{thread}」のモデル「{model}」はここではまだ利用できないため、エージェントのモデルを使用します。",
  "error.import.transferSharedSkillsNotAdded": "ファイル内の共有スキルをこのサーバーに追加できませんでした。",
  "error.import.transferMemberPreferencesSkipped": {
    other: "{count} 人のメンバーの選択を保存できませんでした。",
  },
  "error.import.transferSharedSkillExists":
    "同じ名前で異なるファイルを持つ共有スキルが、このサーバーにすでにあります。",
  "error.import.transferServerPreferencesUnsaved": {
    other: "ファイル内のサーバー設定 {count} 件をこのサーバーに保存できませんでした。",
  },
  "error.import.transferServerPreferencesSkipped": {
    other: "ファイル内のサーバーの環境設定 {count} 件はここでは無効なため、インポートされません。",
  },
  "error.import.transferRoutineFlowSkipped": "インポートでルーティンフローが 1 つ除外されました。{reason}",
  "error.import.transferCustomAgentCommand":
    "{name}: カスタムエージェントはコマンドを実行するため、インポートされません。コマンド「{command}」を確認し、設定でエージェントを追加し直してください。",
  "error.import.transferOlderSkillLimit":
    "以前のバージョンの OpenBot は、各エージェントの最初の {limit} 個のスキルだけを取り込みます。",
  "error.import.transferSkillLimit":
    "{name}: エージェントが持てるスキルは {limit} 個までのため、{total} 個のスキルのうち最初の {limit} 個だけがファイルに含まれています。",
  "error.import.transferFilesGone": {
    other: "エクスポートの実行中に {count} 個のファイルが削除されたため、ファイルに含まれていません。",
  },
  "error.import.transferFileBusy":
    "別のプログラムが「{item}」を使用しているため、エクスポートで読み取れません。そのプログラムを閉じてから、もう一度お試しください。",
  "error.import.transferFileNoAccess":
    "OpenBot には「{item}」を読み取る権限がありません。権限を変更してから、もう一度お試しください。",
  "error.import.transferFilePathLong":
    "「{item}」のパスが長すぎるため、エクスポートで読み取れません。移動するか名前を変更してパスを短くしてから、もう一度お試しください。",
  "error.import.transferFileUnreadable":
    "エクスポートで「{item}」を読み取れません。それを使用しているプログラムを閉じるか、このフォルダーの外に移動してから、もう一度お試しください。",
  "error.import.transferProviderKey": "{name}: 設定で API キーを入力し直してください。",
  "error.import.transferAgentEnv": "{name}: 設定で {names} の値を入力し直してください。",
  "error.import.transferMcpValues":
    "{name}: MCP サーバーはオフの状態で追加されます。コマンドを確認し、値と完全なアドレスを入力し直してから、マーケットプレイス、アプリでオンにしてください。",
  "error.import.transferMcpSignIn":
    "{name}: アプリはオフの状態で追加されます。もう一度接続してから、マーケットプレイス、アプリでオンにしてください。",
  "error.import.transferValuesCleared":
    "{name}: シークレットを含む可能性のある値が、引数またはアドレスから削除されました。設定で入力し直してください。",
  "error.import.transferSharedKept": {
    other: "共有フォルダー内の {count} 個のファイルはすでにここにあるため、そのまま保持されます。",
  },
  "error.import.transferPartSkipped":
    "ファイルの一部をインポートできませんでした。ほかの部分はこのサーバーにあるため、ファイルを再度インポートしないでください。",
  "error.import.transferStalled":
    "サーバーが応答しなかったため、アップロードが止まりました。接続を確認してから、もう一度お試しください。",
  "error.import.transferDiskFull":
    "サーバーのディスクに、転送ファイル用の空き容量が足りません。サーバーの空き容量を増やしてから、もう一度お試しください。",
  "error.import.transferQuotaReached":
    "サーバーがストレージの上限に達したため、転送ファイルを保存できません。サーバーの空き容量を増やしてから、もう一度お試しください。",
  "error.import.transferStillPreparing":
    "サーバーはまだファイルを準備しています。数分待ってから、同じ選択内容でもう一度お試しください。",
} as const satisfies PartialTranslation<typeof source>;
