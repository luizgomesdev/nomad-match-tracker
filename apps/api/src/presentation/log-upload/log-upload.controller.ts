import {
    Controller,
    Post,
    HttpCode,
    HttpStatus,
    UseInterceptors,
    UploadedFile,
    BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ParseLogFileUseCase } from '../../application/use-cases/parse-log-file.use-case';

@Controller('api/logs')
export class LogUploadController {
    constructor(private readonly parseLogFile: ParseLogFileUseCase) {}

    @Post('upload')
    @HttpCode(HttpStatus.CREATED)
    @UseInterceptors(FileInterceptor('file'))
    async upload(@UploadedFile() file: Express.Multer.File) {
        if (!file) {
            throw new BadRequestException('No file uploaded');
        }

        const fileContent = file.buffer.toString('utf-8');
        const result = await this.parseLogFile.execute({ fileContent });

        return {
            statusCode: HttpStatus.CREATED,
            data: result,
            message: `${result.matchCount} match(es) imported successfully`,
        };
    }
}
