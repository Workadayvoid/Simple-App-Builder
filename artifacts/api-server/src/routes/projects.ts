import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { projectsTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .substring(0, 60) || "project";
}

router.get("/projects", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const projects = await db
    .select()
    .from(projectsTable)
    .where(eq(projectsTable.userId, req.user.id))
    .orderBy(projectsTable.updatedAt);
  res.json({ projects });
});

router.post("/projects", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const { name, templateType } = req.body;
  if (!name || typeof name !== "string") {
    res.status(400).json({ error: "name is required" });
    return;
  }

  let blockXml = "";
  if (templateType === "todo") {
    blockXml = `<xml xmlns="https://developers.google.com/blockly/xml"><block type="screen_root" x="20" y="20"><field name="SCREEN_NAME">TodoApp</field><statement name="CHILDREN"><block type="flatlist_block"><field name="DATA_VAR">todos</field><next><block type="text_input_block"><field name="PLACEHOLDER">Add todo...</field><field name="VAR_NAME">newTodo</field></block></next></block></statement></block></xml>`;
  }

  const slug = slugify(name) + "-" + Date.now().toString(36);

  const [project] = await db
    .insert(projectsTable)
    .values({
      name,
      slug,
      userId: req.user.id,
      blockXml,
      templateType: templateType ?? null,
    })
    .returning();

  res.status(201).json(project);
});

router.get("/projects/:id", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [project] = await db
    .select()
    .from(projectsTable)
    .where(and(eq(projectsTable.id, id), eq(projectsTable.userId, req.user.id)));
  if (!project) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(project);
});

router.put("/projects/:id", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const { name, blockXml } = req.body;
  const updates: Partial<{ name: string; blockXml: string; updatedAt: Date }> = {
    updatedAt: new Date(),
  };
  if (name !== undefined) updates.name = name;
  if (blockXml !== undefined) updates.blockXml = blockXml;

  const [project] = await db
    .update(projectsTable)
    .set(updates)
    .where(and(eq(projectsTable.id, id), eq(projectsTable.userId, req.user.id)))
    .returning();
  if (!project) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(project);
});

router.delete("/projects/:id", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [deleted] = await db
    .delete(projectsTable)
    .where(and(eq(projectsTable.id, id), eq(projectsTable.userId, req.user.id)))
    .returning();
  if (!deleted) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json({ success: true });
});

router.post("/projects/:id/ai-refine", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const { blockJson } = req.body;
  if (!blockJson) {
    res.status(400).json({ error: "blockJson is required" });
    return;
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "OpenAI not configured" });
    return;
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are a React Native expert. Given a JSON representation of a block-based React Native app, output clean, idiomatic React Native code using functional components and hooks. The code should be production-ready with TypeScript types. Return only the code, no markdown fences.`,
          },
          {
            role: "user",
            content: `Refine this React Native block JSON into clean code:\n\n${blockJson}`,
          },
        ],
        max_tokens: 2000,
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      req.log.error({ err }, "OpenAI API error");
      res.status(500).json({ error: "AI service error" });
      return;
    }

    const data = (await response.json()) as {
      choices: Array<{ message: { content: string } }>;
    };
    const refinedCode = data.choices[0]?.message?.content ?? "";

    res.json({ refinedCode, explanation: null });
  } catch (err) {
    req.log.error({ err }, "AI refine error");
    res.status(500).json({ error: "AI refinement failed" });
  }
});

export default router;
