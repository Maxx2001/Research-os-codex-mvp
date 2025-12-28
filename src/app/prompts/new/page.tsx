import PromptCreator from "@/components/prompts/PromptCreator";

export default function NewPromptPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">Author prompts</p>
        <h1 className="text-2xl font-semibold">New Prompt</h1>
      </div>
      <PromptCreator />
    </div>
  );
}
