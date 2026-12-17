import "reflect-metadata";
import { Controller, Get, Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { FastifyAdapter } from "@nestjs/platform-fastify";
import { initDB, ping, history } from "@vd/database";
import { names, colors, finishRoutes, styles, finishers } from "@vd/game-data";
@Controller("api")
class ArenaController {
  @Get("health") async health() {
    await ping();
    return { status: "ok", database: "postgres" };
  }
  @Get("creatures") roster() {
    return names.map((name, id) => ({
      id,
      name,
      color: colors[id],
      hp: 100,
      finishRoutes,
      combo: styles[id],
      finisher: finishers[id],
    }));
  }
  @Get("matches") matches() {
    return history();
  }
}
@Module({ controllers: [ArenaController] })
class AppModule {}
await initDB();
const api = await NestFactory.create(AppModule, new FastifyAdapter());
api.enableCors({ origin: ["http://localhost:5173", "http://127.0.0.1:5173"] });
await api.listen(3010, "127.0.0.1");
