import { exports } from "cloudflare:workers";
import { expect, it } from "vite-plus/test";

it("answers the health check", async () => {
	const response = await exports.default.fetch("https://example.com/", {
		headers: { Origin: "https://yashwaikar.com" },
	});
	expect(response.status).toBe(200);
	expect(await response.json()).toEqual({ ok: true, name: "Alder is awake" });
});
