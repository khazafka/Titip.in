# AI data boundary

AI integration is deferred until the P0 workflow is stable.

When implemented:

- inference runs only in the browser with Transformers.js and ONNX,
- input is limited to informal order text,
- bank-account details and payment-proof images never enter AI prompts,
- model output is untrusted and must pass Zod validation,
- output appears in an editable preview,
- user confirmation is required before copying data into the ordinary form,
- AI never writes directly to Supabase,
- manual ordering remains independent and available.

No model, worker, prompt, or inference code exists in Phase 4.
