/** Página da manhã no WhatsApp do administrador (server/resumoDiario.ts): só o administrador vê e mexe */
import { z } from "zod";
import { adminProcedure, router } from "../_core/trpc";

const R = () => import("../resumoDiario");

export const resumoDiarioRouter = router({
  estado: adminProcedure.query(async () => ({ ligado: await (await R()).resumoDiarioLigado() })),
  previa: adminProcedure.query(async () => (await R()).previaResumoDiario()),
  definirLigado: adminProcedure.input(z.object({ ligado: z.boolean() }))
    .mutation(async ({ input, ctx }) => { await (await R()).definirResumoDiarioLigado(input.ligado, ctx.user.id); return { ok: true }; }),
  enviarAgora: adminProcedure.mutation(async () => (await R()).enviarResumoDiario()),
});
