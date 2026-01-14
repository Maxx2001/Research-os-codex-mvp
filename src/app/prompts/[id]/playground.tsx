"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Copy } from "lucide-react";

interface Props {
  template: string;
  vars: string[];
}

export function PromptPlayground({ template, vars }: Props) {
  const [values, setValues] = useState<Record<string, string>>({});
  const rendered = useMemo(() => {
    let output = template;
    for (const key of vars) {
      const value = values[key] || `<${key}>`;
      output = output.replace(new RegExp(`{{${key}}}`, "g"), value);
    }
    return output;
  }, [template, vars, values]);

  const copy = async () => {
    await navigator.clipboard.writeText(rendered || template);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Fill variables</CardTitle>
        <CardDescription>Render the prompt with sample values and copy.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-1">
          {vars.length === 0 && <p className="text-sm text-muted-foreground">No variables detected.</p>}
          {vars.map((variable) => (
            <div key={variable} className="space-y-1">
              <label className="text-sm font-medium">{variable}</label>
              <Input value={values[variable] || ""} onChange={(e) => setValues((v) => ({ ...v, [variable]: e.target.value }))} />
            </div>
          ))}
        </div>
        <div className="space-y-2 lg:col-span-2">
          <Textarea value={rendered} readOnly rows={vars.length ? 12 : 8} />
          <Button type="button" variant="secondary" onClick={copy} className="flex items-center gap-2">
            <Copy className="h-4 w-4" /> Copy to clipboard
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
