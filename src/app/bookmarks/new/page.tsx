import NewBookmarkForm from "@/components/items/NewBookmarkForm";

export default function NewBookmarkPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">Capture quickly</p>
        <h1 className="text-2xl font-semibold">New Bookmark</h1>
      </div>
      <NewBookmarkForm />
    </div>
  );
}
