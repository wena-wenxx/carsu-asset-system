import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity()
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column('integer', { default: 1 })
  quantity: number;

  @Column('float', { default: 0 })
  price: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ default: 'other' })
  category: string;

  @Column({ default: 'General' })
  department: string;

  @CreateDateColumn()
  createdAt: Date;
}