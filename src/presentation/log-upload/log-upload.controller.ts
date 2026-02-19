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
import {
    ApiTags,
    ApiOperation,
    ApiConsumes,
    ApiBody,
    ApiResponse,
} from '@nestjs/swagger';
import { ParseLogFileUseCase } from '../../application/use-cases/parse-log-file.use-case';

@ApiTags('Logs')
@Controller('api/logs')
export class LogUploadController {
    constructor(private readonly parseLogFile: ParseLogFileUseCase) {}

    @Post('upload')
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({ summary: 'Upload and process an FPS match log file' })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        description: 'FPS match log file (.txt)',
        schema: {
            type: 'object',
            properties: {
                file: { type: 'string', format: 'binary' },
            },
            required: ['file'],
        },
    })
    @ApiResponse({ status: 201, description: 'Log processed successfully' })
    @ApiResponse({ status: 400, description: 'No file uploaded or invalid log format' })
    @ApiResponse({ status: 409, description: 'Match already exists' })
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
