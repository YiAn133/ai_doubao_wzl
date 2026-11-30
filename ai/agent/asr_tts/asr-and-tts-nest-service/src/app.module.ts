import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule } from '@nestjs/config';
import {ServeStaticModule} from '@nestjs/serve-static'
import { join } from 'path';
import { AiModule } from './ai/ai.module.js';

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com
    ConfigModule.forRoot({
      envFilePath:".env",
      isGlobal:true
    }),
    // 后端可以将这个页面返回给前端
    ServeStaticModule.forRoot({
      rootPath:join(process.cwd(),'public'),
      
    }),
    AiModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
