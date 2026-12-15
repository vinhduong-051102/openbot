import { parseApplyModelProfileInput } from "@openbot/contracts/ipc";
import type { AgentService } from "../../backend/agent-service";
import { runCauseEffect } from "../../backend/effect-boundary";
import { handler, type IpcGroupHandlers, payloadHandler } from "./define-ipc-group";
import {
  parseCreateModelProfileInput,
  parseDeleteModelProfileInput,
  parseModelProfileAgentId,
  parseUpdateModelProfileInput,
} from "./model-profile-inputs";

export interface ModelProfileIpcDependencies {
  service: Pick<
    AgentService,
    | "listModelProfiles"
    | "createModelProfile"
    | "updateModelProfile"
    | "deleteModelProfile"
    | "agentModelProfileState"
    | "applyModelProfile"
    | "listModelProfileSectionDefaults"
  >;
}

export function modelProfileIpcHandlers({
  service,
}: ModelProfileIpcDependencies): Pick<IpcGroupHandlers, "modelProfiles"> {
  return {
    modelProfiles: {
      list: handler(() => service.listModelProfiles()),
      create: payloadHandler(parseCreateModelProfileInput, (input) =>
        runCauseEffect(service.createModelProfile(input)),
      ),
      update: payloadHandler(parseUpdateModelProfileInput, (input) =>
        runCauseEffect(service.updateModelProfile(input)),
      ),
      delete: payloadHandler(parseDeleteModelProfileInput, ({ id }) => runCauseEffect(service.deleteModelProfile(id))),
      getAgentState: payloadHandler(parseModelProfileAgentId, (agentId) => service.agentModelProfileState(agentId)),
      apply: payloadHandler(parseApplyModelProfileInput, (input) => runCauseEffect(service.applyModelProfile(input))),
      listSectionDefaults: handler(() => service.listModelProfileSectionDefaults()),
    },
  };
}
