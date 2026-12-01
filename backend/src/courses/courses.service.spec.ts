import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PrismaService } from '../prisma/prisma.service.js';
import { CoursesService } from './courses.service.js';

const prisma = { course: { findMany: vi.fn(), findUnique: vi.fn() } };
const service = new CoursesService(prisma as unknown as PrismaService);
const course = { id: 1, title: 'React para Iniciantes', category: { id: 1 }, lessons: [] };
const include = {
  category: true,
  lessons: { orderBy: { position: 'asc' } },
};

describe('CoursesService', () => {
  beforeEach(() => vi.resetAllMocks());

  it('lista cursos por título com categoria e aulas ordenadas', async () => {
    prisma.course.findMany.mockResolvedValue([course]);

    await expect(service.findAll()).resolves.toEqual([course]);
    expect(prisma.course.findMany).toHaveBeenCalledExactlyOnceWith({
      include,
      orderBy: { title: 'asc' },
    });
  });

  it('busca o curso pelo ID com categoria e aulas ordenadas', async () => {
    prisma.course.findUnique.mockResolvedValue(course);

    await expect(service.findOne(1)).resolves.toEqual(course);
    expect(prisma.course.findUnique).toHaveBeenCalledExactlyOnceWith({
      where: { id: 1 },
      include,
    });
  });

  it('lança NotFoundException para curso inexistente', async () => {
    prisma.course.findUnique.mockResolvedValue(null);

    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });
});
