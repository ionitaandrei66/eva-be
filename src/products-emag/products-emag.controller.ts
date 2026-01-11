import {
  Body,
  Controller,
  Get,
  Headers,
  NotFoundException,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UsersService } from '../users/services/users.service';
import { JwtService } from '@nestjs/jwt';
import { ProductsEmagService } from './services/products-emag.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateAgendaResponse } from './interfaces/create-products-response.interface';
import {
  ProductEmagInterface,
  UpdateProductEmagDto,
} from './interfaces/products.interface';
import { ProductEmag } from './schemas/products-emag.schema';

@Controller('products-v1')
export class ProductsEmagController {
  constructor(
    private jwtService: JwtService,
    private userService: UsersService,
    private productsService: ProductsEmagService,
  ) {}

  public decodeJWT(codedJWT: string): string | { [key: string]: never } {
    const jwt = codedJWT.replace('Bearer ', '');
    return this.jwtService.decode(jwt);
  }

  @UseGuards(JwtAuthGuard)
  @Post('creatProduct')
  @UseInterceptors(FileInterceptor('profile'))
  async creatProduct(
    @Headers('Authorization') auth: string,
    @Body() req: ProductEmagInterface,
    @UploadedFile() file: File,
  ): Promise<CreateAgendaResponse> {
    const decodedJWT = this.decodeJWT(auth);
    const user = await this.userService.findOneById(decodedJWT['id']);
    if (user?.role === 'adminEva2') {
      await this.productsService.create({
        ...req,
        profile: file,
      });
      return { status: 'success' };
    }
    throw new NotFoundException({
      message: 'The Action has Failed.',
    });
  }

  @Get('getAllProducts')
  async getAllAgenda(): Promise<ProductEmag[]> {
    try {
      return await this.productsService.getAll();
    } catch (error) {
      throw new NotFoundException({
        message: 'The Action has Failed.',
        error: error.message || error,
      });
    }
  }

  @Get('getAllProductsByType/:type')
  async getAllProductsByType(
    @Param('type') type: string,
  ): Promise<ProductEmag[]> {
    try {
      return await this.productsService.getAllByType(type);
    } catch (error) {
      throw new NotFoundException({
        message: 'The Action has Failed.',
        error: error.message || error,
      });
    }
  }

  @Get('getAllProductsByCategory/:category')
  async getAllProductsByCategory(
    @Param('category') category: string,
  ): Promise<ProductEmag[]> {
    try {
      return await this.productsService.getAllByCategory(category);
    } catch (error) {
      throw new NotFoundException({
        message: 'The Action has Failed.',
        error: error.message || error,
      });
    }
  }

  @Get('getAllProductsBySearch/:search')
  async getAllProductsBySearch(
    @Param('search') search: string,
  ): Promise<ProductEmag[]> {
    try {
      return await this.productsService.getAllByTitle(search);
    } catch (error) {
      throw new NotFoundException({
        message: 'The Action has Failed.',
        error: error.message || error,
      });
    }
  }

  @Post('getAllProductsByIds')
  async getAllProductsByIds(
    @Body() req: { ids: string[] },
  ): Promise<ProductEmag[]> {
    try {
      return await this.productsService.getAllByIds(req.ids);
    } catch (error) {
      throw new NotFoundException({
        message: 'The Action has Failed.',
        error: error.message || error,
      });
    }
  }

  @Post(':id/pictures')
  async addProductPictures(
    @Param('id') id: string,
    @Body('pictures') pictures: string[],
  ) {
    try {
      return await this.productsService.addPictures(id, pictures);
    } catch (error) {
      throw new NotFoundException({
        message: 'The Action has Failed.',
        error: error.message || error,
      });
    }
  }

  @Patch(':id')
  async updateProduct(
    @Param('id') id: string,
    @Body() updateData: UpdateProductEmagDto,
  ) {
    try {
      return await this.productsService.updateProductById(id, updateData);
    } catch (error) {
      throw new NotFoundException({
        message: 'The Action has Failed.',
        error: error.message || error,
      });
    }
  }
}
