import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  InternalServerErrorException,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './services/auth.service';
import { Response } from 'express';
import { Request } from 'express';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/services/users.service';
import { UserAuthDTO } from './models/user-auth-d-t.o';
import { jwtConstants } from './constants';
import { User } from '../users/schemas/user.schema';
import { UserAuthInterface } from './models/user-auth.interface';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private jwtService: JwtService,
    private userService: UsersService,
  ) {}

  public decodeJWT(codedJWT: string): string | { [key: string]: any } {
    const jwt = codedJWT.replace('Bearer ', '');
    return this.jwtService.decode(jwt);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() req: UserAuthDTO,
    @Res({ passthrough: true }) res: Response,
  ) {
    return await this.authService.handleLogin(req, res);
  }

  @Get('check')
  checkAuth(@Req() req: Request) {
    const token = req.cookies?.['access_token'];
    if (!token) throw new UnauthorizedException('No token');

    try {
      const decoded = this.decodeJWT(token);
      if (decoded) return { authenticated: true };
    } catch (err) {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  @Get('checkForAdmin')
  async checkAdmin(@Req() req: Request) {
    const token = req.cookies?.['access_token'];
    if (!token) throw new UnauthorizedException('No token');

    try {
      const decoded = this.jwtService.verify(token, {
        secret: jwtConstants.secret,
      });
      const user = await this.userService.findByEmail(decoded['email']);

      if (user.role === 'adminEva2') {
        return { role: true };
      }
      throw new UnauthorizedException('Invalid role');
    } catch (err) {
      throw new UnauthorizedException('Invalid role');
    }
  }

  @Get('test-encrypt')
  async testEncrypt() {
    const encryptedPassword =
      await this.authService.hashAndEncodePass('SecurePass123!');
    return { encryptedPassword };
  }

  @Post('register')
  async register(
    @Body() body: UserAuthInterface,
    @Res({ passthrough: true }) res: Response,
  ) {
    const existingEmail: User = await this.userService.findByEmail(body.email);
    if (!existingEmail) {
      try {
        const newPass: string = await this.authService.hashAndEncodePass(
          body.password,
        );
        const result = await this.userService.create({
          ...body,
          password: newPass,
        });
        if (result.status === 'ok') {
          return await this.authService.handleLogin(
            { email: body.email, password: body.password },
            res,
          );
        }
      } catch (err) {
        throw new InternalServerErrorException(
          'Registration failed. Please try again later.',
        );
      }
    } else {
      throw new BadRequestException('This email is already registered.');
    }
  }
}
