import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, JoinColumn } from 'typeorm';
import { User } from '../users/user.entity';

@Entity()
export class ActivityLog {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    userId: number;

    @Column()
    action: string;

    @Column('text')
    description: string;

    @Column({ nullable: true })
    entityType?: string;

    @Column({ nullable: true })
    entityId?: number;

    @CreateDateColumn()
    timestamp: Date;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'userId' })
    user: User;
}