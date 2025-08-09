import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../../users/services/users.service';
import { jwtConstants } from '../constants';
import * as bcrypt from 'bcrypt';
import { scrypt } from 'crypto';
import * as crypto from 'crypto';
import { promisify } from 'util';
import { UserAuthInterface } from '../models/user-auth.interface';
import { User } from '../../users/schemas/user.schema';
import { Response } from 'express';
import { UserAuthDTO } from '../models/user-auth-d-t.o';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async securityKey() {
    return (await promisify(scrypt)('4VLQ17LMA6', 'salt', 32)) as Buffer;
  }

  async initVector() {
    return (await promisify(scrypt)('W1KBBV9OH9', 'salt', 16)) as Buffer;
  }

  async checkPass(BasePass: string, NormalPass: string): Promise<any> {
    const crypto = require('crypto');
    const algorithm = 'aes-256-cbc';
    const decipher = crypto.createDecipheriv(
      algorithm,
      await this.securityKey(),
      await this.initVector(),
    );
    let decryptedData = decipher.update(BasePass, 'hex', 'utf-8');
    decryptedData += decipher.final('utf8');
    return await bcrypt.compare(NormalPass, decryptedData);
  }

  async validateUser(email: string, pass: string): Promise<User> {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      return null;
    }
    const checkP = await this.checkPass(user['password'], pass);
    if (user && checkP === true) {
      return user;
    }
    return null;
  }

  async login(user: UserAuthInterface) {
    const userExists = await this.validateUser(user.email, user.password);
    if (userExists) {
      console.log(userExists);
      const payload = { email: userExists.email, id: userExists.id };

      return {
        access_token: this.jwtService.sign(payload, {
          secret: jwtConstants.secret,
        }),
        id: userExists.id,
        email: user.email,
        username: user.username,
      };
    } else {
      throw new UnauthorizedException();
    }
  }

  async hashAndEncodePass(pass: string): Promise<string> {
    if (!pass) {
      throw new Error('Password is required');
    }

    const salt = await bcrypt.genSalt();
    const hash = await bcrypt.hash(pass, salt);

    const algorithm = 'aes-256-cbc';
    const key = await this.securityKey(); // trebuie să returneze un Buffer de 32 bytes
    const iv = await this.initVector(); // trebuie să returneze un Buffer de 16 bytes

    const cipher = crypto.createCipheriv(algorithm, key, iv);
    let encryptedData = cipher.update(hash, 'utf-8', 'hex');
    encryptedData += cipher.final('hex');

    return encryptedData;
  }

  async handleLogin(
    req: UserAuthDTO,
    res: Response,
  ): Promise<{ status: string; message: string }> {
    const body = await this.login(req);
    res.cookie('access_token', body.access_token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 100000,
    });
    return {
      status: 'success',
      message: 'Account created and user logged in successfully',
    };
  }
}
