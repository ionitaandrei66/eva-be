import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { StreamableFile } from '@nestjs/common';
export type ProductEmagDocument = ProductEmag & Document;

@Schema()
export class ProductEmag extends Document {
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

  @Prop()
  stars: number;

  @Prop()
  link: string;
}

export const ProductsEmagSettingsSchema =
  SchemaFactory.createForClass(ProductEmag);
