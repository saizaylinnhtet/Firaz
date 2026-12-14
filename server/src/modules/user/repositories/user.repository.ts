import type { Prisma } from "@/generated/prisma/client.js"; 
import prisma from "@/infrastructure/database/prisma.js";
import type { CreateUserData, UpdateUserData } from "@/modules/user/types/user.types.js";


export class UserRepository {
  async findById(id: number, tx?: Prisma.TransactionClient) {
    const db = tx ?? prisma;
    return db.user.findUnique({
        where: {
            id
        }
    })
  }

  async createUser(data: CreateUserData, tx?: Prisma.TransactionClient) {
    const db = tx ?? prisma;
    return db.user.create({
      data,
    });
  }

  async findByEmail(email: string, tx?: Prisma.TransactionClient) {
    const db = tx ?? prisma;
    return db.user.findUnique({
      where: {
        email,
      },
    });
  }

  async updateUser(userId: number, data: UpdateUserData, tx?: Prisma.TransactionClient) {
    const db = tx ?? prisma;
    return db.user.update({
      where: {
        id: userId,
      },
      data,
    });
  }
}
