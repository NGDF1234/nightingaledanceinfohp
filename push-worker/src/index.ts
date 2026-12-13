export default {
  fetch() {
    return Response.json({ error: "notifications discontinued" }, { status: 410 });
  },
} satisfies ExportedHandler;
