import { Controller, Get, HttpCode } from '@nestjs/common';
import { LessonService } from './lesson.service';

/**
 * 兴趣卡落地页共享业务接口：认音手册与扩展练习。
 * 数据来自共享音符目录常量，轻量无状态。
 */
@Controller('api')
export class LessonController {
  constructor(private readonly lessonService: LessonService) {}

  @Get('lesson/manual')
  @HttpCode(200)
  getManual() {
    return this.lessonService.getManual();
  }

  @Get('lesson/quiz')
  @HttpCode(200)
  getExtendedQuiz() {
    return this.lessonService.getExtendedQuiz();
  }
}
