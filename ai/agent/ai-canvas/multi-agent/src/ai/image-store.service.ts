import {
  Injectable
} from '@nestjs/common';
import { ImageDto } from './dto/image.dto.js';

@Injectable()
export class ImageStoreService {
  add(dto: ImageDto) {
    return dto;
  }
}
