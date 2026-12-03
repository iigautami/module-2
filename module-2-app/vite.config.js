import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { isBuildingGeometry, hasLockedRatios } from "./src/buildingGeometryValidation.js";
function localLayoutSave() {
    return { name: "module2-local-layout", configureServer(server) {
            server.middlewares.use("/__module2/building-layout", async (request, response) => {
                if (request.method !== "PUT") {
                    response.statusCode = 405;
                    response.end();
                    return;
                }
                if (request.headers.origin && request.headers.origin !== `http://${request.headers.host}`) {
                    response.statusCode = 403;
                    response.end();
                    return;
                }
                try {
                    let body = "";
                    for await (const chunk of request) {
                        body += chunk;
                        if (body.length > 20000)
                            throw new Error("Layout too large");
                    }
                    const layout = JSON.parse(body);
                    if (!isBuildingGeometry(layout) || !hasLockedRatios(layout)) {
                        response.statusCode = 400;
                        response.end("Invalid layout");
                        return;
                    }
                    await writeFile(fileURLToPath(new URL("./src/buildingGeometryData.js", import.meta.url)), "export default " + JSON.stringify(layout, null, 2) + ";\n");
                    response.setHeader("Content-Type", "application/json");
                    response.end('{"saved":true}');
                }
                catch {
                    response.statusCode = 400;
                    response.end("Could not save layout");
                }
            });
        } };
}
export default defineConfig({ cacheDir: ".vite", plugins: [react(), tailwindcss(), localLayoutSave()], server: { host: "127.0.0.1", port: 5174, strictPort: true }, preview: { host: "127.0.0.1", port: 5174 } });
