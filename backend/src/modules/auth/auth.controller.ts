import { Body, Controller, Get, Post, Query } from '@nestjs/common';

import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth_service: AuthService) {}

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth_service.login(dto);
  }

  @Post('logout')
  logout(@Query('usuario_id') usuario_id?: string) {
    return this.auth_service.logout(usuario_id);
  }

  @Get('me')
  me(@Query('usuario_id') usuario_id: string) {
    return this.auth_service.me(usuario_id);
  }
}
