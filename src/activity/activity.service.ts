import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActivityLog } from './activity.entity';

@Injectable()
export class ActivityService {
    constructor(
        @InjectRepository(ActivityLog)
        private activityRepository: Repository<ActivityLog>,
    ) { }

    async logActivity(userId: number, action: string, description: string, entityType?: string, entityId?: number) {
        const activity = this.activityRepository.create({
            userId,
            action,
            description,
            entityType,
            entityId,
            timestamp: new Date(),
        });

        return this.activityRepository.save(activity);
    }

    async getRecentActivities(limit: number = 10): Promise<ActivityLog[]> {
        return this.activityRepository.find({
            relations: ['user'],
            order: { timestamp: 'DESC' },
            take: limit,
        });
    }

    async getUserActivities(userId: number, limit: number = 10): Promise<ActivityLog[]> {
        return this.activityRepository.find({
            where: { userId },
            relations: ['user'],
            order: { timestamp: 'DESC' },
            take: limit,
        });
    }
}