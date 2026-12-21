import { Injectable } from '@nestjs/common';
import { OssService } from './oss.service.js';
import { ImageStoreService } from './image-store.service.js';
import { ImageDto } from './dto/image.dto.js';


@Injectable()
export class AiService {
  constructor(
    private readonly ossService: OssService,
    private readonly imageStoreService: ImageStoreService
  ) {

  }
  getUploadSignature(ext ?:string) {
   return this.ossService.createUploadPolicy(ext);
  }

  createImage(dto: ImageDto) {
    // 多模态大模型  生成图片.... 
    return this.imageStoreService.add(dto);
  }
}
