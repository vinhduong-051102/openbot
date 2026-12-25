import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { ServerSettingsModal } from "../src/features/servers/ServerSettingsModal";
import { STORY_AGENT_STATUS, STORY_MODELS } from "../src/preview/fixtures";
import { ServerSettingsStory, serverSettingsArgs } from "./server-settings-story";

const meta = {
  title: "Settings/Model profiles",
  component: ServerSettingsModal,
  render: (args) => <ServerSettingsStory settings={args} />,
  args: serverSettingsArgs(),
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof ServerSettingsModal>;

export default meta;

export const Editor: StoryObj<typeof meta> = {
  args: {
    initialSection: "model-profiles",
    modelProfiles: {
      agentStatus: () => STORY_AGENT_STATUS,
      modelOptions: () => STORY_MODELS,
      listAgents: async () => [],
    },
  },
};
