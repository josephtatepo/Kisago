import express, { type Express, type RequestHandler } from "express";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";

export function registerObjectStorageRoutes(
  app: Express,
  requireAuth: RequestHandler,
): void {
  const objectStorageService = new ObjectStorageService();

  /**
   * Step 1 — client asks for an upload slot.
   *
   * POST /api/uploads/request-url
   * Body: { name, size, contentType }
   * Response: { uploadURL: "/api/uploads/file/:id", objectPath: "/objects/uploads/:id" }
   *
   * The upload goes to our own server (not directly to GCS) so there are no
   * browser CORS restrictions.
   */
  app.post("/api/uploads/request-url", (req, res) => {
    try {
      const { name, size, contentType } = req.body;
      if (!name) {
        return res.status(400).json({ error: "Missing required field: name" });
      }

      const objectId = objectStorageService.reserveUploadId();
      const uploadURL = `/api/uploads/file/${objectId}`;
      const objectPath = `/objects/uploads/${objectId}`;

      res.json({
        uploadURL,
        objectPath,
        metadata: { name, size, contentType },
      });
    } catch (error) {
      console.error("Error reserving upload slot:", error);
      res.status(500).json({ error: "Failed to reserve upload slot" });
    }
  });

  /**
   * Step 2 — client PUTs the raw file bytes here.
   *
   * PUT /api/uploads/file/:objectId
   * Body: raw binary (Content-Type = the file's MIME type)
   *
   * express.raw() parses any content-type as a Buffer so the image bytes
   * don't get mangled by the global express.json() middleware.
   */
  app.put(
    "/api/uploads/file/:objectId",
    requireAuth,
    express.raw({ type: "*/*", limit: "50mb" }),
    async (req, res) => {
      try {
        const { objectId } = req.params;
        if (!/^[0-9a-f-]{36}$/i.test(objectId)) {
          return res.status(400).json({ error: "Invalid object ID" });
        }

        const contentType =
          (req.headers["content-type"] as string | undefined) ||
          "application/octet-stream";
        const fileData = req.body as Buffer;

        if (!fileData || fileData.length === 0) {
          return res.status(400).json({ error: "Empty file body" });
        }

        await objectStorageService.saveUploadedFile(
          objectId,
          fileData,
          contentType,
        );

        res.json({ success: true });
      } catch (error) {
        console.error("Error saving uploaded file:", error);
        res.status(500).json({ error: "Failed to save file" });
      }
    },
  );

  /**
   * Serve stored objects.
   * GET /objects/* — streams the file from object storage.
   */
  app.get("/objects/*objectPath", async (req, res) => {
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(
        req.path,
      );
      await objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error serving object:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.status(404).json({ error: "Object not found" });
      }
      return res.status(500).json({ error: "Failed to serve object" });
    }
  });
}
