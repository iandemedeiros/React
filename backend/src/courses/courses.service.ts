import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { Prisma } from '../generated/prisma/client.js';

const courseRelations = {
  category: true,
  lessons: { orderBy: { position: 'asc' } },
} satisfies Prisma.CourseInclude;

@Injectable()
export class CoursesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.course.findMany({
      include: courseRelations,
      orderBy: { title: 'asc' },
    });
  }

  async findOne(id: number) {
    const course = await this.prisma.course.findUnique({
      where: { id },
      include: courseRelations,
    });

    if (!course) {
      throw new NotFoundException('Curso não encontrado');
    }

    return course;
  }
}
