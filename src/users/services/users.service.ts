import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../schemas/user.schema';
import { v4 as uuid } from 'uuid';
import { UserAuthInterface } from '../../auth/models/user-auth.interface';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly model: Model<UserDocument>,
  ) {}

  async findOneById(uuid: string): Promise<User | undefined> {
    return this.model.findOne({ uuid: uuid });
  }

  async findByEmail(email: string): Promise<User | undefined> {
    return this.model.findOne({ email: email });
  }

  async create(user: UserAuthInterface): Promise<any> {
    try {
      await new this.model({
        id: uuid(),
        email: user.email,
        username: user.username,
        name: '',
        password: user.password,
        role: 1,
      }).save();

      return { status: 'ok', message: 'User Created' };
    } catch (err) {
      throw new Error(`User creation failed, try again!`);
    }
  }
}
