import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/error/import";

export const messages = {
  "error.import.sessionAccount": "{name}의 계정을 확인하세요",
  "error.import.sessionEffort": "{name}: 이 서버는 추론 강도 {effort}을(를) 제공하지 않아서 기본값을 사용해요.",
  "error.import.sessionExcluded": "제외된 비공개 파일: {count}",
  "error.import.sessionFileLeftOut":
    "비밀번호나 키가 들어 있을 수 있어 이 세션을 저장한 컴퓨터에 남겨 두었어요: {name}",
  "error.import.sessionFileRefused": "세션에는 압축 파일을 담을 수 없어 동기화하지 않았어요: {name}",
  "error.import.sessionFolderLeftOut": "이 세션을 저장한 컴퓨터에서 선택한 대로 동기화하지 않았어요: {name}",
  "error.import.sessionMoreLeftOut": "이 세션을 저장한 컴퓨터에 남겨 둔 항목 추가: {count}",
  "error.import.sessionFilesStay":
    "일부 파일은 동기화된 데이터에 없었어요. OpenBot은 해당 파일을 바꾸지 않았어요. 파일은 이 컴퓨터의 {path}에 그대로 있어요",
  "error.import.sessionFileMissing": "첨부 파일 {name}을(를) 찾을 수 없어요. 채팅에서 삭제하거나 파일을 복원하세요.",
  "error.import.sessionSecretFound": "이 항목에 비밀번호나 키가 들어 있을 수 있어 아무것도 전송하지 않았어요: {name}",
  "error.import.sessionOverLimit":
    "세션 크기는 {size}이고 한도는 {limit}이에요. 큰 폴더의 동기화를 끄세요. 가장 큰 항목: {items}",
  "error.import.sessionFoldersDamaged":
    "동기화하지 않는 폴더 목록을 읽을 수 없어 아무것도 전송하지 않았어요. OpenBot 데이터 폴더의 {name}을(를) 복구하거나 삭제하세요.",
  "error.import.sessionFoldersFailed": "이 세션의 폴더를 읽을 수 없어요. 다시 시도하세요.",
  "error.import.sessionMasked":
    "이 백업에서 텍스트가 가려진 항목: {count}. OpenBot이 비밀번호나 키처럼 보이는 텍스트를 [redacted](으)로 바꿨어요. 백업에는 원본 텍스트가 없으니 필요하면 원래 워크스페이스를 보관하세요.",
  "error.import.sessionMaskedBefore":
    "이 백업은 텍스트가 가려진 버전을 이어받았어요. 원본 텍스트는 작성된 워크스페이스에만 있으니 필요하면 그 워크스페이스를 보관하세요.",
  "error.import.sessionConflict":
    "로컬 변경 사항이 아직 전송되지 않았을 수 있어요. 충돌을 피하려고 현재 워크스페이스는 따로 보관해요. 복원하기 전에 공유 서버 설정을 확인하세요.",
  "error.import.sessionSignIn": "{name}에 다시 로그인하세요",
  "error.import.sessionTimezoneKept":
    "백업의 {remote} 대신 이 서버에서 아직 전송하지 않은 시간대 {local}을(를) 유지해요.",
  "error.import.sessionSettingKept": "이 서버에서 아직 전송하지 않은 설정을 유지해요: {detail}",
  "error.import.sessionSettingNotApplied": "설정이 백업대로 적용되지 않아 가져오기를 승인하지 않아요: {detail}",
  "error.import.sessionSettingsCopy": "가져오기 전에 OpenBot이 이 서버의 현재 설정 사본을 {path}에 저장해요",
  "error.import.sessionIdentityKept": "이 서버 고유의 이름과 로고를 유지해요.",
  "error.import.sessionSetting.timezone": "시간대",
  "error.import.sessionSetting.personality": "응답 스타일",
  "error.import.sessionSetting.sharedInstructions": "공유 지침",
  "error.import.sessionSetting.busyMessageMode": "에이전트 작업 중 메시지",
  "error.import.sessionSetting.agentDefaults": "에이전트 기본값",
  "error.import.sessionSetting.memoryLimit": "메모리 한도",
  "error.import.sessionSetting.skillLimit": "스킬 한도",
  "error.import.sessionSetting.memoryReview": "메모리 검토",
  "error.import.sessionSetting.skillLearning": "스킬 학습",
  "error.import.sessionSetting.promptCacheTtl": "프롬프트 캐시",
  "error.import.sessionSetting.ownerNotificationLevel": "소유자 알림",
  "error.import.sessionSetting.browsingMemory": "탐색 메모리",
  "error.import.sessionSetting.claudeUserSetup": "Claude 사용자 설정",
  "error.import.sessionSetting.cacheExpiryCompaction": "캐시 만료 전 압축",
  "error.import.sessionSetting.backgroundCompaction": "백그라운드 압축",
  "error.import.sessionSetting.appStudio": "App Studio",
  "error.import.sessionSetting.promptSuggestions": "다음 메시지 제안",
  "error.import.sessionSetting.mediaApprovalCredits": "미디어 승인 크레딧",
  "error.import.sessionSetting.claudeCompactWindow": "Claude 컨텍스트 크기",
  "error.import.sessionSetting.contextCompactionSizes": "컨텍스트 크기",
  "error.import.sessionSetting.machineAlerts": "컴퓨터 알림",
  "error.import.sessionSetting.modelVisibility": "숨긴 모델",
  "error.import.sessionSetting.turnLimits": "작업 한도",
  "error.import.sessionSetting.googleAppsUsage": "Google 앱 크레딧 한도",
  "error.import.sessionSetting.memberNotifications": "멤버 알림",
  "error.import.manifestNotJson": "{manifest}이(가) 올바른 JSON이 아니에요.",
  "error.import.notAgentExport": "{manifest}은(는) OpenBot 에이전트 내보내기 파일이 아니에요.",
  "error.import.newerExportSkill":
    "더 최신 내보내기 스킬로 만든 파일이에요. OpenBot을 업데이트한 후 다시 시도해 주세요.",
  "error.import.noAgents": "내보내기 파일에 에이전트가 없어요.",
  "error.import.tooManyAgents": "내보내기 파일에 에이전트가 {limit}개를 넘게 들어 있어요.",
  "error.import.tooManyChannels": "내보내기 파일에 채널이 {limit}개를 넘게 들어 있어요.",
  "error.import.channelSkipped": "{name}: 내보내기 파일에 이 채널의 에이전트가 없어서 채널을 건너뛰었어요.",
  "error.import.membersLeftOut": "{name}: 이 내보내기 파일에서 에이전트가 아닌 멤버는 제외했어요.",
  "error.import.leadNotMember": "{name}: 리드가 멤버가 아니어서 채널에 리드가 없어요.",
  "error.import.routineLimit": "{name}: 처음 {limit}개의 루틴만 가져왔어요.",
  "error.import.routineInvalid":
    '{name}: 루틴 "{routine}"은(는) 이름, 텍스트 또는 일정이 올바르지 않아서 건너뛰었어요.',
  "error.import.memoriesSkipped": {
    other: "{name}: 비어 있거나 {limit}자보다 긴 메모리 {count}개를 건너뛰었어요.",
  },
  "error.import.memoryLimit": "{name}: 처음 {limit}개의 메모리만 가져왔어요.",
  "error.import.memoryInclusionReset":
    "{name}: 모든 채팅에서 사용할 메모리를 복원하지 못해 OpenBot이 다시 선택했습니다.",
  "error.import.manifestMissing": "내보내기 파일에 {manifest}이(가) 있어야 해요.",
  "error.import.skillFolderMissing": "{name}: 스킬 폴더 {skill}에 SKILL.md가 없어요.",
  "error.import.avatarSkipped": "{name}: 아바타가 512 KB 이하의 PNG, JPEG 또는 WebP가 아니어서 건너뛰었어요.",
  "error.import.exportClosed": "내보내기 파일이 더 이상 열려 있지 않아요. 다시 선택해 주세요.",
  "error.import.agentNotInExport": "선택한 항목에 내보내기 파일에 없는 에이전트가 있어요.",
  "error.import.channelNotInExport": "선택한 항목에 내보내기 파일에 없는 채널이 있어요.",
  "error.import.serverAgentLimit": "서버당 에이전트는 최대 {limit}개까지 가능해요.",
  "error.import.exportChanged": "확인한 후 내보내기 파일이 변경되었어요. 다시 선택해 주세요.",
  "error.import.noMembersImported": "이 채널의 에이전트를 하나도 가져오지 못했어요.",
  "error.import.leadNotImported": "{name}: 리드를 가져오지 못해서 리드가 없어요.",
  "error.import.routineSkipped": '{name}: 루틴 "{routine}"을(를) 건너뛰었어요. {reason}',
  "error.import.fileRenamed": "{name}: {file}이(가) 이미 있어서 이 사본을 {saved}(으)로 저장했어요.",
  "error.import.fileSkipped": "{name}: 파일 {file}을(를) 건너뛰었어요. {reason}",
  "error.import.chooseZip": ".zip 파일을 선택해 주세요.",
  "error.import.unsafeFile": "내보내기 파일에 안전하지 않은 파일이 있어요: {name}",
  "error.import.tooManyFiles": "내보내기 파일은 파일 {limit}개 이하여야 해요.",
  "error.import.diskSpace":
    "{name}: 파일에 {size} GB의 여유 디스크 공간이 필요한데 여유 공간은 {free} GB예요. 공간을 확보한 뒤 에이전트를 다시 가져오세요.",
  "error.import.remoteExpandedTooLarge": "내보내기 파일은 압축을 풀었을 때 500 MB 이하, 파일 {limit}개 이하여야 해요.",
  "error.import.zipInvalid":
    "선택한 파일이 올바른 .zip이 아니에요. Grok Bot이 아직 저장 중이라면 잠시 기다린 후 다시 선택해 주세요.",
  "error.import.entryDamaged": "내보내기 파일 안의 파일이 손상되었어요.",
  "error.import.foldersSkipped": {
    other: ".git 및 node_modules 폴더의 파일 {count}개는 제외돼요. 도구로 다시 만들 수 있어요.",
  },
  "error.import.fullPathsSkipped": {
    other: "이름이 컴퓨터의 전체 경로라서 파일 {count}개는 제외돼요.",
  },
  "error.import.fullPathSkillsSkipped": {
    other: "{name}: 폴더 이름이 컴퓨터의 전체 경로라서 스킬 {count}개는 제외돼요.",
  },
  "error.import.onlyFullPaths":
    "내보내기의 모든 파일 이름이 컴퓨터의 전체 경로라서 아무것도 가져올 수 없어요. OpenBot 내보내기 에이전트로 다시 내보내 주세요.",
  "error.import.transferChannelThreadsLeftOut": "{name}의 스레드는 옮기지 않아요. 메인 채팅만 옮겨요.",
  "error.import.transferFoldersLeftOut": "node_modules, .venv, .git 같은 폴더는 워크스페이스 파일에서 제외돼요.",
  "error.import.empty": "내보내기 파일이 비어 있어요.",
  "error.import.remoteZipTooLarge": "참여 중인 서버로 가져오려면 내보내기 파일이 100 MB 이하의 .zip이어야 해요.",
  "error.import.hostBusy": "서버가 다른 내보내기 파일을 읽고 있어요. 몇 분 후 다시 시도해 주세요.",
  "error.import.uploadDiskSpace":
    "내보낸 파일에는 서버 디스크 여유 공간이 {size}GB 필요하지만 {free}GB만 비어 있어요. 서버의 공간을 확보한 다음 내보낸 파일을 다시 선택해 주세요.",
  "error.import.remoteZipTooLargeOldHost":
    "이 서버는 100MB까지의 내보낸 파일만 받아요. 더 큰 파일을 가져오려면 서버의 OpenBot을 업데이트해 주세요.",
  "error.import.skillKept":
    '{name}: 서버에 이미 스킬 "{skill}"이(가) 있어서 에이전트가 그 스킬을 사용해요. 관리자에게 업데이트를 요청해 주세요.',
  "error.import.skillRenamed":
    '{name}: 스킬 "{skill}"의 이름이 다른 스킬의 이름과 너무 비슷해서 "{renamed}"(으)로 저장돼요.',
  "error.import.hermesNoProfiles":
    "이 폴더에는 Hermes 프로필이 없어요. config.yaml 또는 SOUL.md가 있는 Hermes 폴더를 선택해 주세요.",
  "error.import.hermesClosed": "Hermes 프로필이 더 이상 열려 있지 않아요. 다시 읽어 주세요.",
  "error.import.hermesProfileMissing": "선택한 항목에 읽지 않은 Hermes 프로필이 있어요.",
  "error.import.hermesSoulLong":
    "{name}: SOUL.md가 {limit}자보다 길어서 지침에는 앞부분만 유지했어요. 전체 파일은 imported/hermes/SOUL.md에 있어요.",
  "error.import.hermesSkillSkipped": '{name}: 스킬 "{skill}"을(를) 건너뛰었어요. {reason}',
  "error.import.hermesSkillCodeAdded": "프로필을 읽은 후에 코드가 추가되었어요. 허용하려면 프로필을 다시 읽어 주세요.",
  "error.import.hermesLinkNotSaved":
    "{name}: 이 프로필에서 만든 에이전트를 OpenBot이 저장하지 못해서, 다음 가져오기에서는 새 에이전트로 추가돼요.",
  "error.import.transferRemoteTooLarge":
    "참여 중인 서버용 이전 파일은 100 MB 이하여야 해요. 워크스페이스 파일을 끄거나 에이전트를 더 적게 내보내 주세요.",
  "error.import.transferNotFile": "이 파일은 OpenBot 이전 파일이 아니에요.",
  "error.import.transferNewer":
    "더 최신 버전의 OpenBot으로 만든 파일이에요. OpenBot을 업데이트한 후 다시 시도해 주세요.",
  "error.import.transferEmpty": "파일에 에이전트도 설정도 없어요.",
  "error.import.transferTooLarge":
    "이전 파일은 2 GB 이하, 파일 50,000개 이하여야 해요. 워크스페이스 파일을 끄거나 에이전트를 더 적게 내보내 주세요.",
  "error.import.transferOverLimit":
    "이전 파일은 64 GB 이하, 파일 500,000개 이하여야 해요. 워크스페이스 파일을 끄거나 에이전트를 더 적게 내보내 주세요.",
  "error.import.transferHostUpdate":
    "이 서버는 2 GB 이하, 파일 50,000개 이하의 이전 파일만 받아요. 더 큰 파일을 보내려면 서버를 업데이트해 주세요.",
  "error.import.transferAgentInvalid": "파일의 에이전트 {number}이(가) 올바르지 않아서 건너뛰었어요.",
  "error.import.transferSettingsInvalid": "파일의 앱 설정이 올바르지 않아서 가져오지 않았어요.",
  "error.import.transferModelMissing":
    '{name}: 모델 "{model}"을(를) 아직 여기서 사용할 수 없어서 에이전트가 기본 모델을 사용해요. 제공자가 준비되면 모델을 다시 선택해 주세요.',
  "error.import.transferModelWaits":
    '{name}: 에이전트가 "{model}" 모델을 그대로 유지해요. 에이전트를 사용하려면 {provider}을(를) 연결해 주세요.',
  "error.import.transferSettingSkipped": "{name}을(를) 가져오지 않았어요. {reason}",
  "error.import.transferRoutineModelMissing":
    '{name}: 루틴 "{routine}"의 모델 "{model}"을(를) 아직 여기서 사용할 수 없어서 에이전트의 모델을 사용해요.',
  "error.import.transferRunsSkipped": '{name}: 루틴 "{routine}"의 실행 기록은 가져오지 않아요.',
  "error.import.transferSharedSkillsSkipped": "공유 스킬을 읽을 수 없어서 파일에 포함되지 않았어요.",
  "error.import.transferThreadModelMissing":
    '{name}: 스레드 "{thread}"의 모델 "{model}"을(를) 아직 여기서 사용할 수 없어서 에이전트의 모델을 사용해요.',
  "error.import.transferSharedSkillsNotAdded": "파일의 공유 스킬을 이 서버에 추가할 수 없었어요.",
  "error.import.transferMemberPreferencesSkipped": {
    other: "멤버 {count}명의 선택을 저장할 수 없었어요.",
  },
  "error.import.transferSharedSkillExists": "이름이 같고 파일이 다른 공유 스킬이 이 서버에 이미 있어요.",
  "error.import.transferServerPreferencesUnsaved": {
    other: "파일의 서버 환경설정 {count}개를 이 서버에 저장하지 못했어요.",
  },
  "error.import.transferServerPreferencesSkipped": {
    other: "파일의 서버 환경설정 {count}개가 여기서 유효하지 않아 가져오지 않아요.",
  },
  "error.import.transferRoutineFlowSkipped": "가져오기에서 루틴 플로우 하나를 제외했어요. {reason}",
  "error.import.transferCustomAgentCommand":
    '{name}: 커스텀 에이전트는 명령을 실행하므로 가져오지 않았어요. 명령 "{command}"을(를) 확인한 후 설정에서 에이전트를 다시 추가해 주세요.',
  "error.import.transferOlderSkillLimit": "이전 버전의 OpenBot은 각 에이전트의 처음 {limit}개 스킬만 가져와요.",
  "error.import.transferSkillLimit":
    "{name}: 에이전트는 스킬을 {limit}개까지 가질 수 있어서, 스킬 {total}개 중 처음 {limit}개만 파일에 있어요.",
  "error.import.transferFilesGone": {
    other: "내보내는 동안 파일 {count}개가 삭제되어 파일에 포함되지 않았어요.",
  },
  "error.import.transferFileBusy":
    "다른 프로그램이 “{item}”을(를) 사용하고 있어서 내보내기에서 읽을 수 없어요. 그 프로그램을 닫은 다음 다시 시도해 주세요.",
  "error.import.transferFileNoAccess":
    "OpenBot에 “{item}”을(를) 읽을 권한이 없어요. 권한을 변경한 다음 다시 시도해 주세요.",
  "error.import.transferFilePathLong":
    "“{item}”의 경로가 너무 길어서 내보내기에서 읽을 수 없어요. 경로가 짧아지도록 옮기거나 이름을 바꾼 다음 다시 시도해 주세요.",
  "error.import.transferFileUnreadable":
    "내보내기에서 “{item}”을(를) 읽을 수 없어요. 이 항목을 사용하는 프로그램을 닫거나 이 폴더 밖으로 옮긴 다음 다시 시도해 주세요.",
  "error.import.transferProviderKey": "{name}: 설정에서 API 키를 다시 입력해 주세요.",
  "error.import.transferAgentEnv": "{name}: 설정에서 {names} 값을 다시 입력해 주세요.",
  "error.import.transferMcpValues":
    "{name}: MCP 서버를 꺼진 상태로 추가했어요. 명령을 확인하고 값과 전체 주소를 다시 입력한 후 마켓플레이스, 앱에서 켜 주세요.",
  "error.import.transferMcpSignIn":
    "{name}: 앱을 꺼진 상태로 추가했어요. 다시 연결한 후 마켓플레이스, 앱에서 켜 주세요.",
  "error.import.transferValuesCleared":
    "{name}: 비밀 정보가 들어 있을 수 있는 값을 인수 또는 주소에서 제거했어요. 설정에서 다시 입력해 주세요.",
  "error.import.transferSharedKept": {
    other: "공유 폴더의 파일 {count}개는 이미 여기에 있어서 그대로 두었어요.",
  },
  "error.import.transferPartSkipped":
    "파일의 일부를 가져오지 못했어요. 나머지 부분은 이 서버에 있으니 파일을 다시 가져오지 마세요.",
  "error.import.transferStalled": "서버가 응답하지 않아 업로드가 멈췄어요. 연결을 확인한 다음 다시 시도하세요.",
  "error.import.transferDiskFull":
    "서버의 디스크 여유 공간이 전송 파일을 저장하기에 부족해요. 서버의 공간을 확보한 다음 다시 시도하세요.",
  "error.import.transferQuotaReached":
    "서버가 저장 용량 한도에 도달해서 전송 파일을 저장할 수 없어요. 서버의 공간을 확보한 다음 다시 시도하세요.",
  "error.import.transferStillPreparing":
    "서버가 아직 파일을 준비하고 있어요. 몇 분 기다린 다음 같은 선택으로 다시 시도하세요.",
} as const satisfies PartialTranslation<typeof source>;
