import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
  ) { }

  async findAll(): Promise<Product[]> {
    return this.productsRepository.find({
      order: { createdAt: 'DESC' }
    });
  }

  async findOne(id: number): Promise<Product> {
    const product = await this.productsRepository.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return product;
  }

  async create(productData: Partial<Product>): Promise<Product> {
    console.log(' Creating product with data:', productData);
    const product = this.productsRepository.create(productData);
    const result = await this.productsRepository.save(product);
    console.log(' Product created:', result);
    return result;
  }

  async update(id: number, productData: Partial<Product>): Promise<Product> {
    await this.productsRepository.update(id, productData);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.productsRepository.delete(id);
  }

  async getCategories(): Promise<string[]> {
    try {
      const products = await this.findAll();
      const categories = [...new Set(products.map(p => p.category))];
      return categories.filter(c => c).sort();
    } catch (error) {
      console.error('Error getting categories:', error);
      return ['computers', 'projectors', 'printers', 'lab-equipment', 'furniture', 'other'];
    }
  }
}