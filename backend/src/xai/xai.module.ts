import { Module } from '@nestjs/common';
import { XaiResponsesService } from './services/xai-responses.service';
import { XSearchService } from './services/x-search.service';

@Module({
  providers: [XaiResponsesService, XSearchService],
  exports: [XaiResponsesService, XSearchService],
})
export class XaiModule {}
