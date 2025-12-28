"use client";

import { VaultItem } from "@/lib/types";
import { mergeDetectedVariables, renderPromptTemplate } from "@/services/ai";
import { useMemo, useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Badge } from "../ui/badge";

export function PromptPlayground({ item }: { item: VaultItem }) {
  const fm = item.frontmatter as any;
  const variables = mergeDetectedVariables(item.content, fm.vars);
  const [values, setValues] = useState<Record<string, string>>({});
  const rendered = useMemo(() => renderPromptTemplate(item.content, values), [item.content, values]);

  const copy = async () => {
    await navigator.clipboard.writeText(rendered);
    alert("Prompt copied");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <div className="mb-3 flex flex-wrap gap-2">
            {variables.map((variable) => (
              <Badge key={variable} variant="secondary">
                {variable}
              </Badge>
            ))}
          </div>
          <Textarea value={item.content} readOnly className="min-h-[280px]" />
        </div>
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <h3 className="mb-3 font-semibold">Fill variables</h3>
          <div className="space-y-3">
            {variables.map((variable) => (
              <Input
                key={variable}
                placeholder={variable}
                value={values[variable] || ""}
                onChange={(e) => setValues((v) => ({ ...v, [variable]: e.target.value }))}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="space-y-4">
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <h3 className="mb-3 font-semibold">Rendered prompt</h3>
          <Textarea value={rendered} readOnly className="min-h-[360px]" />
          <Button className="mt-3" onClick={copy}>
            Copy to clipboard
          </Button>
        </div>
      </div>
    </div>
  );
}
