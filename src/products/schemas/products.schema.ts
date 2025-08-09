import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { StreamableFile } from '@nestjs/common';
export type ProductDocument = Product & Document;

@Schema()
export class Product extends Document {
  @Prop()
  id: string;

  @Prop()
  price: number;

  @Prop({ type: Object })
  specification: Record<string, string | number | boolean>;

  @Prop()
  stock: boolean;

  @Prop()
  code: string;

  @Prop()
  title: string;

  @Prop()
  description: string;

  @Prop()
  category: string;

  @Prop()
  type: string;

  @Prop({ type: StreamableFile })
  profile: File;

  @Prop({ type: [StreamableFile] })
  pictures: File[];

  @Prop()
  stars: number;
}

export const ProductsSettingsSchema = SchemaFactory.createForClass(Product);
