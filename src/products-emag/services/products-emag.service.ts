import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  ProductEmagInterface,
  UpdateProductEmagDto,
} from '../interfaces/products.interface';
import {
  ProductEmag,
  ProductEmagDocument,
} from '../schemas/products-emag.schema';

@Injectable()
export class ProductsEmagService {
  constructor(
    @InjectModel(ProductEmag.name)
    private readonly model: Model<ProductEmagDocument>,
  ) {}

  async create(
    product: ProductEmagInterface,
  ): Promise<ProductEmag | undefined> {
    return await new this.model({
      ...product,
    }).save();
  }

  async getAll(): Promise<ProductEmag[]> {
    return await this.model.find().exec();
  }

  async getAllByType(type: string): Promise<ProductEmag[]> {
    return await this.model.find({ type: type }).exec();
  }

  async getAllByCategory(category: string): Promise<ProductEmag[]> {
    return await this.model.find({ category: category }).exec();
  }

  async getAllByTitle(searchTerm: string): Promise<ProductEmag[]> {
    return await this.model
      .find({
        title: { $regex: searchTerm, $options: 'i' },
      })
      .exec();
  }

  async getAllByIds(ids: string[]): Promise<ProductEmag[]> {
    return await this.model
      .find({
        id: { $in: ids },
      })
      .exec();
  }

  async addPictures(
    productId: string,
    newPictures: string[],
  ): Promise<ProductEmag> {
    return await this.model
      .findOneAndUpdate(
        { id: productId },
        { $push: { pictures: { $each: newPictures } } },
        { new: true },
      )
      .exec();
  }

  async updateProductById(
    productId: string,
    updateData: UpdateProductEmagDto,
  ): Promise<ProductEmag> {
    return await this.model
      .findOneAndUpdate({ id: productId }, { $set: updateData }, { new: true })
      .exec();
  }
}
