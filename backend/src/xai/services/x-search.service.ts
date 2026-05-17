import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { XSearchParams } from '@grok/shared';

@Injectable()
export class XSearchService {
  private readonly logger = new Logger(XSearchService.name);

  validateXSearchParams(params: XSearchParams): boolean {
    if (!params) {
      return true;
    }

    // Validate date format if provided
    if (params.from_date) {
      try {
        new Date(params.from_date);
      } catch (e) {
        throw new BadRequestException('Invalid from_date format');
      }
    }

    if (params.to_date) {
      try {
        new Date(params.to_date);
      } catch (e) {
        throw new BadRequestException('Invalid to_date format');
      }
    }

    // Validate date range
    if (params.from_date && params.to_date) {
      const fromDate = new Date(params.from_date);
      const toDate = new Date(params.to_date);

      if (fromDate > toDate) {
        throw new BadRequestException(
          'from_date must be before to_date',
        );
      }
    }

    // Validate handles
    if (params.allowed_x_handles) {
      if (
        !Array.isArray(params.allowed_x_handles) ||
        !params.allowed_x_handles.every((h) => typeof h === 'string')
      ) {
        throw new BadRequestException(
          'allowed_x_handles must be an array of strings',
        );
      }
    }

    if (params.excluded_x_handles) {
      if (
        !Array.isArray(params.excluded_x_handles) ||
        !params.excluded_x_handles.every((h) => typeof h === 'string')
      ) {
        throw new BadRequestException(
          'excluded_x_handles must be an array of strings',
        );
      }
    }

    return true;
  }

  buildXSearchTool(params: XSearchParams) {
    this.validateXSearchParams(params);

    const tool: any = {
      type: 'x_search',
    };

    if (params.allowed_x_handles?.length > 0) {
      tool.allowed_x_handles = params.allowed_x_handles;
    }

    if (params.excluded_x_handles?.length > 0) {
      tool.excluded_x_handles = params.excluded_x_handles;
    }

    if (params.from_date) {
      tool.from_date = params.from_date;
    }

    if (params.to_date) {
      tool.to_date = params.to_date;
    }

    return tool;
  }

  getDefaultTimeRange(days: number = 7): {
    from_date: string;
    to_date: string;
  } {
    const now = new Date();
    const from = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

    return {
      from_date: from.toISOString(),
      to_date: now.toISOString(),
    };
  }
}
