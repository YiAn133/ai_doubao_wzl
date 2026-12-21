import { 
  Controller,
  Get,
  Post,
  Query,
  Body
} from '@nestjs/common';
import { AiService } from './ai.service.js';
import { ImageDto } from './dto/image.dto.js';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}
  // 后端api给前端提供上传图片的签名
  @Get('/oss/upload-signature')
  // Query 装饰器用于获取查询参数 ext ?: string 表示 ext 是可选的字符串类型
  getUploadSignature(@Query('ext') ext ?:string) {
    console.log(ext);
    return this.aiService.getUploadSignature(ext);
  }
  // nestjs 对 请求体进行解析 data transform object 
  @Post('image')
  createImage(@Body() dto:ImageDto ) {
    // console.log(dto);
    return this.aiService.createImage(dto);
  }
}
