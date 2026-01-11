import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductsEmagService } from './services/products-emag.service';
import { JwtService } from '@nestjs/jwt';
import { UsersModule } from '../users/users.module';
import {
  ProductEmag,
  ProductsEmagSettingsSchema,
} from './schemas/products-emag.schema';
import { ProductsEmagController } from './products-emag.controller';

@Module({
  providers: [ProductsEmagService, JwtService],
  exports: [ProductsEmagService],
  imports: [
    UsersModule,
    MongooseModule.forFeature([
      { name: ProductEmag.name, schema: ProductsEmagSettingsSchema },
    ]),
  ],
  controllers: [ProductsEmagController],
})
export class ProductsEmagModule {}
