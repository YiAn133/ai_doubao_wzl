import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
// node 内置的crypto 加密模块， 哈希， UUID , 加解密
// 生成一个不容易重复的UUID字符串
import OSS  from 'ali-oss';
import { randomUUID } from 'node:crypto';

export interface OssUploadSignature {
  // oss 主机名 https://ai-canvas.oss-cn-beijing.aliyuncs.com
  host: string;
  // oss 上传路径 例如 ai-canvas/uploads/1212121212.png
  key: string;
  url: string;
  // OSS 访问密匙 
  OSSAccessKeyId: string;
  policy: string;
  // OSS 签名
  Signature: string;
  expire: string;
}

@Injectable()
export class OssService {
  private bucket: string;
  private region: string;
  // OSS 客户端
  private readonly postClient: OSS;

  constructor(
    private readonly config: ConfigService
  ) {
    this.bucket = this.trimEnv('OSS_BUCKET');
    this.region = this.trimEnv('OSS_REGION');
    const accessKeyId = this.trimEnv('OSS_ACCESS_KEY_ID');
    const accessKeySecret = this.trimEnv('OSS_ACCESS_KEY_SECRET');

    this.postClient = new OSS({
      region: this.region,
      accessKeyId,
      accessKeySecret,
      bucket: this.bucket,
    })
    console.log(this.postClient, '----------------------------');
  }

  private trimEnv(key:string):string {
    return this.config.getOrThrow<string>(key).trim();
  }

  createUploadPolicy(ext = '.jpg'): OssUploadSignature {
    const prefix = this.config.get<string>(
      'OSS_UPLOAD_PREFIX',
      // 没有配置默认值时，默认使用 ai-canvas/uploads
      'ai-canvas/uploads'
    )
    const nomalizedExt = ext.startsWith('.')?ext:`.${ext}`
    const key = `${prefix}/${Date.now()}-${randomUUID()}${nomalizedExt}` 
    const host = `https://${this.bucket}.${this.region}.aliyuncs.com`;
    const expire = new Date();
    expire.setHours(expire.getHours() + 1);
    // 上传策略
    const policy = {
      expiration: expire.toISOString(),
      conditions: [
        ['content-length-range', 0, 1048576000],
        ['eq', '$key', key]
      ]
    } 

    const signature = this.postClient.calculatePostSignature(policy);
    console.log(signature);

    return {
      host,
      key,
      url: `${host}/${key}`,
      Signature:signature.Signature,
      OSSAccessKeyId: signature.OSSAccessKeyId,
      policy: signature.policy,
      expire: expire.toISOString(),
    }
  }
}
