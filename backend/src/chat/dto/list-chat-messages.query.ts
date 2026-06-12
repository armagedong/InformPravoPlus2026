import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsOptional, Max, Min } from 'class-validator';

export class ListChatMessagesQuery {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  limit?: number;

  /** ISO datetime — only messages strictly after this time (for polling). */
  @IsOptional()
  @IsDateString()
  after?: string;
}
