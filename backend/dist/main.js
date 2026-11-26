"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const promises_1 = require("node:dns/promises");
const app_module_1 = require("./app.module");
async function bootstrap() {
    (0, promises_1.setServers)(['1.1.1.1', '8.8.8.8']);
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.setGlobalPrefix('api/v1');
    const port = process.env.PORT ?? 3000;
    await app.listen(port);
    console.log(`Servidor corriendo en http://localhost:${port}/api/v1`);
}
void bootstrap();
//# sourceMappingURL=main.js.map