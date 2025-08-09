import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from '../schemas/products.schema';
import {
  ProductInterface,
  UpdateProductDto,
} from '../interfaces/products.interface';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name)
    private readonly model: Model<ProductDocument>,
  ) {}

  async create(product: ProductInterface): Promise<Product | undefined> {
    return await new this.model({
      ...product,
    }).save();
  }

  async getAll(): Promise<Product[]> {
    return await this.model.find().exec();
  }

  async getAllByType(type: string): Promise<Product[]> {
    return await this.model.find({ type: type }).exec();
  }

  async getAllByCategory(category: string): Promise<Product[]> {
    return await this.model.find({ category: category }).exec();
  }

  async getAllByTitle(searchTerm: string): Promise<Product[]> {
    return await this.model
      .find({
        title: { $regex: searchTerm, $options: 'i' },
      })
      .exec();
  }

  async getAllByIds(ids: string[]): Promise<Product[]> {
    return await this.model
      .find({
        id: { $in: ids },
      })
      .exec();
  }

  async addPictures(
    productId: string,
    newPictures: string[],
  ): Promise<Product> {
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
    updateData: UpdateProductDto,
  ): Promise<Product> {
    return await this.model
      .findOneAndUpdate({ id: productId }, { $set: updateData }, { new: true })
      .exec();
  }
}
