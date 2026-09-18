import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const CodeInput = z.object({ code: z.string().trim().min(4).max(40) });

export const validateAccessCode = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => CodeInput.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const code = data.code.trim().toUpperCase();

    const { data: row, error } = await supabaseAdmin
      .from("access_codes")
      .select("id, used")
      .eq("code", code)
      .maybeSingle();

    if (error) throw new Error("Não foi possível validar o código agora.");
    if (!row) return { ok: false as const, reason: "Código não encontrado." };
    if (row.used) return { ok: false as const, reason: "Este código já foi utilizado." };

    return { ok: true as const, codeId: row.id };
  });

const SubmitInput = z.object({
  code: z.string().trim().min(4).max(40),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160).optional().or(z.literal("")),
  age: z.number().int().min(5).max(110),
  ageGroup: z.enum(["crianca", "adulto"]),
  answers: z.record(z.string(), z.number().int().min(0).max(3)),
  scores: z.record(z.string(), z.unknown()),
  tasks: z.record(z.string(), z.unknown()).optional(),
  taskSummary: z.record(z.string(), z.unknown()).optional(),
  intake: z.record(z.string(), z.unknown()).optional(),
  warmup: z.record(z.string(), z.unknown()).optional(),
  validity: z.array(z.record(z.string(), z.unknown())).optional(),
});

export const submitAssessment = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => SubmitInput.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const code = data.code.trim().toUpperCase();

    const { data: row } = await supabaseAdmin
      .from("access_codes")
      .select("id, used")
      .eq("code", code)
      .maybeSingle();

    if (!row) return { ok: false as const, reason: "Código não encontrado." };
    if (row.used) return { ok: false as const, reason: "Este código já foi utilizado." };

    const { error: insertError } = await supabaseAdmin.from("submissions").insert({
      access_code_id: row.id,
      respondent_name: data.name,
      respondent_email: data.email || null,
      respondent_age: data.age,
      age_group: data.ageGroup,
      answers: data.answers,
      scores: JSON.parse(JSON.stringify(data.scores)),
      tasks: JSON.parse(JSON.stringify(data.tasks ?? {})),
      task_summary: JSON.parse(JSON.stringify(data.taskSummary ?? {})),
      intake: data.intake ? JSON.parse(JSON.stringify(data.intake)) : null,
      warmup: data.warmup ? JSON.parse(JSON.stringify(data.warmup)) : null,
      validity: data.validity ? JSON.parse(JSON.stringify(data.validity)) : null,
    });

    if (insertError) throw new Error("Não foi possível enviar o relatório.");

    await supabaseAdmin
      .from("access_codes")
      .update({ used: true, used_at: new Date().toISOString() })
      .eq("id", row.id);

    return { ok: true as const };
  });
