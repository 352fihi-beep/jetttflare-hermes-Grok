import { t as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-A6pJPYTF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/models-B1l4eUtr.js
var modelStatus_createServerFn_handler = createServerRpc({
	id: "3914c697f52c1037d04cd42b226dd8514ca4535ef4b8525aa1ffb2c185f9ef8b",
	name: "modelStatus",
	filename: "src/lib/hermes/models.ts"
}, (opts) => modelStatus.__executeServer(opts));
var modelStatus = createServerFn({ method: "POST" }).handler(modelStatus_createServerFn_handler, async () => {
	return { grok: Boolean(process.env.XAI_API_KEY) };
});
//#endregion
export { modelStatus_createServerFn_handler };
